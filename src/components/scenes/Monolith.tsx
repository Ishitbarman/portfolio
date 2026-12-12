"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import { makeDotTexture, usePointerNdc } from "./util";
import { useMotionPrefs } from "@/lib/motion";

/* ------------------------------------------------------------------ */
/* Procedural crack texture: branching jagged lines on black.          */
/* ------------------------------------------------------------------ */
function makeCrackTexture(): THREE.CanvasTexture {
  const W = 512;
  const H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const crack = (x: number, y: number, angle: number, len: number, width: number, depth: number) => {
    const heading = angle;
    const pts: [number, number][] = [[x, y]];
    for (let i = 0; i < len; i++) {
      // jagged: big random turns, pulled back toward the main heading
      angle += (rnd() - 0.5) * 1.6;
      angle = angle * 0.75 + heading * 0.25;
      const step = 10 + rnd() * 18;
      x += Math.cos(angle) * step;
      y += Math.sin(angle) * step;
      pts.push([x, y]);
      if (depth < 3 && rnd() < 0.14) crack(x, y, angle + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd()), len * 0.5, width * 0.6, depth + 1);
    }
    // glow passes: wide + faint, then thin + bright
    for (const [w, a] of [[width * 5, 0.08], [width * 2.2, 0.25], [width, 1]] as const) {
      g.strokeStyle = `rgba(255,255,255,${a})`;
      g.lineWidth = w;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
    }
  };
  crack(W * 0.55, 0, Math.PI / 2 + 0.15, 52, 3.4, 0);
  crack(0, H * 0.3, 0.35, 24, 2.4, 1);
  crack(W, H * 0.58, Math.PI - 0.45, 22, 2.4, 1);
  crack(W * 0.15, H, -Math.PI / 2 + 0.4, 34, 2.6, 1);
  crack(W * 0.8, H * 0.95, -Math.PI / 2 - 0.5, 20, 2, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ------------------------------------------------------------------ */
function Slab({ interactive }: { interactive: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const crackTex = useMemo(() => makeCrackTexture(), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 3.1, 0.75)), []);
  const uniforms = useMemo(
    () => ({ uCursor: { value: new THREE.Vector2(0.5, 0.5) }, uHeat: { value: 0 }, uTime: { value: 0 } }),
    [],
  );
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: "#2a2d33", // gunmetal
      metalness: 0.6,
      roughness: 0.42,
      emissive: new THREE.Color("#ff4a1c"),
      emissiveMap: crackTex,
      emissiveIntensity: 2.2,
    });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      // object-space normal, so cracks glow only on the broad front/back faces
      // (the thin side faces would squash the texture into streaks)
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vObjNormal;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjNormal = normal;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec2 uCursor;\nuniform float uHeat;\nuniform float uTime;\nvarying vec3 vObjNormal;")
        .replace(
          "#include <emissivemap_fragment>",
          `#ifdef USE_EMISSIVEMAP
            vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
            vec2 dd = (vEmissiveMapUv - uCursor) * vec2(1.0, 2.0);
            float near = exp(-dot(dd, dd) / 0.035);
            float pulse = 0.82 + 0.18 * sin(uTime * 1.6 + vEmissiveMapUv.y * 9.0);
            float face = smoothstep(0.6, 0.9, abs(normalize(vObjNormal).z));
            // veins fade out before the slab's borders: no hard-edged panel look
            vec2 uv = vEmissiveMapUv;
            float edge = smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x)
                       * smoothstep(0.0, 0.1, uv.y) * smoothstep(1.0, 0.9, uv.y);
            float heat = (0.28 * pulse + uHeat * 2.6 * near) * face * edge;
            totalEmissiveRadiance *= emissiveColor.rgb * heat;
          #endif`,
        );
    };
    return m;
  }, [crackTex, uniforms]);

  const { ndc, active } = usePointerNdc(interactive);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const hits = useMemo<THREE.Intersection[]>(() => [], []);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    uniforms.uTime.value += dt;
    const t = state.clock.elapsedTime;
    const px = active.current ? ndc.current.x : 0;
    const py = active.current ? ndc.current.y : 0;
    // slow turn that keeps showing the slab's thickness and side faces
    m.rotation.y = THREE.MathUtils.damp(m.rotation.y, -0.6 + Math.sin(t * 0.22) * 0.38 + px * 0.3, 2.5, dt);
    m.rotation.x = THREE.MathUtils.damp(m.rotation.x, 0.12 + Math.sin(t * 0.17) * 0.05 - py * 0.12, 2.5, dt);
    m.rotation.z = Math.sin(t * 0.13) * 0.03;
    m.position.y = Math.sin(t * 0.6) * 0.05;

    let target = 0;
    if (interactive && active.current) {
      raycaster.setFromCamera(ndc.current, state.camera);
      hits.length = 0;
      m.raycast(raycaster, hits);
      const hit = hits.sort((a, b) => a.distance - b.distance)[0];
      if (hit?.uv) {
        uniforms.uCursor.value.lerp(hit.uv, 0.25);
        target = 1;
      }
    }
    uniforms.uHeat.value = THREE.MathUtils.damp(uniforms.uHeat.value, target, 4, dt);
  });

  return (
    // plain box: every face gets proper 0–1 UVs for the crack texture
    <mesh ref={mesh} position={[-1.05, 0, -0.7]} material={material}>
      <boxGeometry args={[1.2, 3.1, 0.75]} />
      {/* faint ember edge-light so the silhouette reads as a solid block */}
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#ff5d4f" transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
function Embers({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const tex = useMemo(() => makeDotTexture("rgba(255,255,255,1)", "rgba(255,200,160,0.8)"), []);
  const { positions, speeds } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 7;
      p[i * 3 + 1] = (Math.random() - 0.5) * 5;
      p[i * 3 + 2] = (Math.random() - 0.5) * 3;
      s[i] = 0.15 + Math.random() * 0.45;
    }
    return { positions: p, speeds: s };
  }, [count]);

  useFrame((state, dt) => {
    const geo = points.current?.geometry;
    if (!geo) return;
    const arr = geo.attributes.position.array as Float32Array;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * dt;
      arr[i * 3] += Math.sin(t * 0.7 + i) * 0.12 * dt;
      if (arr[i * 3 + 1] > 2.6) {
        arr[i * 3 + 1] = -2.6;
        arr[i * 3] = (Math.random() - 0.5) * 7;
      }
    }
    geo.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={tex}
        size={0.07}
        sizeAttenuation
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#ff8a4a"
        opacity={0.85}
      />
    </points>
  );
}

/** Cyber hero scene: rotating metallic monolith with ember cracks + drifting ash/embers. */
export default function MonolithScene() {
  const { touch, reduced } = useMotionPrefs();
  return (
    <SceneCanvas className="absolute inset-0" camera={{ position: [0, 0, 7], fov: 35 }}>
      <fog attach="fog" args={["#050505", 6, 11]} />
      <ambientLight intensity={0.25} />
      {/* rim light from behind-left picks out the slab's side and top faces */}
      <directionalLight position={[-5, 2, -3]} intensity={2.2} color="#ff6a3d" />
      <directionalLight position={[-3, 4, 5]} intensity={1.4} color="#d8d4cf" />
      <pointLight position={[1.5, 0.5, -2]} intensity={40} color="#e5372b" distance={12} />
      <pointLight position={[-3, -2, 2]} intensity={12} color="#ff7a1a" distance={10} />
      <Slab interactive={!touch && !reduced} />
      <Embers count={touch ? 120 : 420} />
    </SceneCanvas>
  );
}
