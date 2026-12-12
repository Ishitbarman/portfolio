"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import { makeDotTexture, usePointerNdc } from "./util";
import { useMotionPrefs } from "@/lib/motion";

const VIOLET = new THREE.Color("#8b5cf6");
const CYAN = new THREE.Color("#22d3ee");
const DIM = new THREE.Color("#2b2560");

interface Graph {
  pos: Float32Array; // node positions
  edges: [number, number][];
}

function buildGraph(n: number): Graph {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    // spread across the whole hero (camera sees ~±5 × ±2.6 at z=0)
    pos[i * 3] = (Math.random() - 0.5) * 10.5;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 5.6;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
  }
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  for (let i = 0; i < n; i++) {
    const d: [number, number][] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const dx = pos[i * 3] - pos[j * 3], dy = pos[i * 3 + 1] - pos[j * 3 + 1], dz = pos[i * 3 + 2] - pos[j * 3 + 2];
      d.push([dx * dx + dy * dy + dz * dz, j]);
    }
    d.sort((a, b) => a[0] - b[0]);
    for (const [, j] of d.slice(0, 3)) {
      const k = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(k)) {
        seen.add(k);
        edges.push([i, j]);
      }
    }
  }
  return { pos, edges };
}

function Network({ nodes, interactive }: { nodes: number; interactive: boolean }) {
  const group = useRef<THREE.Group>(null);
  const graph = useMemo(() => buildGraph(nodes), [nodes]);
  const tex = useMemo(() => makeDotTexture(), []);
  const { ndc, active } = usePointerNdc(interactive);
  const cursor = useRef(new THREE.Vector3(99, 99, 0));
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const inv = useMemo(() => new THREE.Matrix4(), []);

  // node + edge buffers
  const nodeColors = useMemo(() => new Float32Array(nodes * 3), [nodes]);
  const nodeSizes = useMemo(() => new Float32Array(nodes).fill(1), [nodes]);
  const linePos = useMemo(() => {
    const a = new Float32Array(graph.edges.length * 6);
    graph.edges.forEach(([i, j], k) => {
      a.set(graph.pos.subarray(i * 3, i * 3 + 3), k * 6);
      a.set(graph.pos.subarray(j * 3, j * 3 + 3), k * 6 + 3);
    });
    return a;
  }, [graph]);
  const lineColors = useMemo(() => new Float32Array(graph.edges.length * 6), [graph]);
  const heat = useMemo(() => new Float32Array(nodes), [nodes]);

  // signal pulses travelling along edges
  const PULSES = 36;
  const pulses = useMemo(
    () => Array.from({ length: PULSES }, () => ({ e: (Math.random() * graph.edges.length) | 0, t: Math.random(), v: 0.35 + Math.random() * 0.5 })),
    [graph],
  );
  const pulsePos = useMemo(() => new Float32Array(PULSES * 3), []);

  const nodeGeo = useRef<THREE.BufferGeometry>(null);
  const lineGeo = useRef<THREE.BufferGeometry>(null);
  const pulseGeo = useRef<THREE.BufferGeometry>(null);
  const c = useMemo(() => new THREE.Color(), []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.rotation.y = Math.sin(t * 0.08) * 0.25;
    g.rotation.x = Math.sin(t * 0.06) * 0.08;

    // cursor → point on the z=0 plane, in the group's local space
    if (interactive && active.current) {
      raycaster.setFromCamera(ndc.current, state.camera);
      if (raycaster.ray.intersectPlane(plane, tmp)) {
        inv.copy(g.matrixWorld).invert();
        cursor.current.lerp(tmp.applyMatrix4(inv), 0.2);
      }
    } else {
      cursor.current.lerp(tmp.set(99, 99, 0), 0.05);
    }

    // nodes near the cursor light up (and stay warm briefly)
    for (let i = 0; i < nodes; i++) {
      const dx = graph.pos[i * 3] - cursor.current.x;
      const dy = graph.pos[i * 3 + 1] - cursor.current.y;
      const near = Math.exp(-(dx * dx + dy * dy) / 2.6);
      heat[i] = Math.max(near, heat[i] - dt * 0.9);
      const breathe = 0.5 + 0.18 * Math.sin(t * 1.3 + i);
      const h = Math.min(1, breathe + heat[i]);
      c.copy(DIM).lerp(VIOLET, h).lerp(CYAN, heat[i] * 0.8);
      nodeColors.set([c.r, c.g, c.b], i * 3);
      nodeSizes[i] = 1 + heat[i] * 1.6;
    }
    // edges glow where both ends are warm
    graph.edges.forEach(([i, j], k) => {
      const h = Math.min(1, 0.3 + (heat[i] + heat[j]) * 0.7);
      c.copy(DIM).lerp(VIOLET, h).lerp(CYAN, Math.min(heat[i], heat[j]));
      lineColors.set([c.r * h, c.g * h, c.b * h, c.r * h, c.g * h, c.b * h], k * 6);
    });
    // pulses
    pulses.forEach((p, k) => {
      p.t += dt * p.v;
      if (p.t >= 1) {
        // hop to an edge leaving the node we arrived at (keeps signals flowing)
        const end = graph.edges[p.e][1];
        const next = graph.edges.findIndex(([a], idx) => a === end && idx !== p.e);
        p.e = next >= 0 ? next : (Math.random() * graph.edges.length) | 0;
        p.t = 0;
      }
      const [i, j] = graph.edges[p.e];
      for (let a = 0; a < 3; a++) pulsePos[k * 3 + a] = graph.pos[i * 3 + a] + (graph.pos[j * 3 + a] - graph.pos[i * 3 + a]) * p.t;
    });

    if (nodeGeo.current) {
      nodeGeo.current.attributes.color.needsUpdate = true;
      nodeGeo.current.attributes.size.needsUpdate = true;
    }
    if (lineGeo.current) lineGeo.current.attributes.color.needsUpdate = true;
    if (pulseGeo.current) pulseGeo.current.attributes.position.needsUpdate = true;
  });

  const nodeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTex: { value: tex }, uScale: { value: 60 } },
        vertexShader: `
          attribute float size; attribute vec3 color; varying vec3 vColor;
          uniform float uScale;
          void main() {
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = size * uScale / -mv.z;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          uniform sampler2D uTex; varying vec3 vColor;
          void main() { vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vColor * 1.6, t.a); }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [tex],
  );

  return (
    <group ref={group}>
      <lineSegments>
        <bufferGeometry ref={lineGeo}>
          <bufferAttribute attach="attributes-position" args={[linePos, 3]} />
          <bufferAttribute attach="attributes-color" args={[lineColors, 3]} />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <points material={nodeMat}>
        <bufferGeometry ref={nodeGeo}>
          <bufferAttribute attach="attributes-position" args={[graph.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[nodeColors, 3]} />
          <bufferAttribute attach="attributes-size" args={[nodeSizes, 1]} />
        </bufferGeometry>
      </points>
      <points>
        <bufferGeometry ref={pulseGeo}>
          <bufferAttribute attach="attributes-position" args={[pulsePos, 3]} />
        </bufferGeometry>
        <pointsMaterial map={tex} size={0.09} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} color="#7ff3ff" />
      </points>
    </group>
  );
}

/** AI hero scene: an interactive neural network; nodes light up toward the cursor, signals pulse along edges. */
export default function NeuralFieldScene() {
  const { touch, reduced } = useMotionPrefs();
  return (
    <SceneCanvas className="absolute inset-0" camera={{ position: [0, 0, 7], fov: 40 }}>
      <Network nodes={touch ? 70 : 150} interactive={!touch && !reduced} />
    </SceneCanvas>
  );
}
