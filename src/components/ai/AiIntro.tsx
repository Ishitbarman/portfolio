"use client";

import { gsap } from "gsap";
import { IntroShell } from "@/components/intro/IntroShell";
import { aiBoot } from "@/content/sides/intro-scripts";

// A small fixed network diagram: 4-6-6-3 neurons.
const LAYERS = [4, 6, 6, 3];
const W = 320;
const H = 200;
const nodes = LAYERS.flatMap((n, li) =>
  Array.from({ length: n }, (_, i) => ({
    li,
    x: 20 + (li * (W - 40)) / (LAYERS.length - 1),
    y: H / 2 + (i - (n - 1) / 2) * 30,
  })),
);
const edges = nodes.flatMap((a) => nodes.filter((b) => b.li === a.li + 1).map((b) => ({ a, b })));

// A loss curve that drops fast then flattens.
const LW = 320;
const LH = 140;
const lossPath = Array.from({ length: 41 }, (_, i) => {
  const t = i / 40;
  const loss = 0.04 + 2.27 * Math.exp(-5.2 * t) + 0.05 * Math.sin(t * 30) * (1 - t);
  return `${i ? "L" : "M"}${(t * LW).toFixed(1)},${(LH - (loss / 2.4) * LH).toFixed(1)}`;
}).join(" ");

/**
 * AI/ML intro, "model boot" (~3.9s, then the point-cloud portrait reveal):
 *   0.1–1.6  training log
 *   0.5–2.3  loss curve drops, readout counts 2.31 → 0.04
 *   1.2–2.6  neurons light up layer by layer
 *   2.6–3.6  "epoch 1/1 … accuracy 99.2%" holds
 *   3.6–3.9  fade out → the portrait resolves out of a point cloud
 * No flashing: everything fades or draws.
 */
export function AiIntro() {
  return (
    <IntroShell
      id="ai"
      label="Intro animation: a model training run"
      reducedLine={aiBoot.reduced}
      className="bg-[#06071a] text-[#eef0ff]"
      build={({ el, q, done }) => {
        const loss = { v: 2.31 };
        const readout = q(".ai-loss-val")[0];
        const path = q(".ai-loss-path")[0] as unknown as SVGPathElement;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        return gsap
          .timeline()
          .to(q(".ai-title"), { autoAlpha: 1, duration: 0.3 }, 0)
          .to(q(".ai-line"), { autoAlpha: 1, duration: 0.15, stagger: 0.21 }, 0.1)
          .to(q(".ai-chart"), { autoAlpha: 1, duration: 0.3 }, 0.35)
          .to(path, { strokeDashoffset: 0, duration: 1.8, ease: "power2.out" }, 0.5)
          .to(
            loss,
            {
              v: 0.04,
              duration: 1.8,
              ease: "power2.out",
              onUpdate: () => {
                if (readout) readout.textContent = loss.v.toFixed(3);
              },
            },
            0.5,
          )
          .to(q(".ai-net"), { autoAlpha: 1, duration: 0.3 }, 1.1)
          .to(q(".ai-edge"), { opacity: 0.45, duration: 0.5, stagger: 0.004 }, 1.2)
          .to(q(".ai-node"), { fillOpacity: 1, attr: { r: 6 }, duration: 0.35, stagger: 0.045, ease: "back.out(2)" }, 1.25)
          .to(q(".ai-result"), { autoAlpha: 1, y: 0, duration: 0.5, ease: "expo.out" }, 2.6)
          .to(q(".ai-ready"), { autoAlpha: 1, duration: 0.3 }, 3.0)
          .call(done, [], 3.6)
          .to(el, { autoAlpha: 0, duration: 0.35, ease: "power2.in" }, 3.6);
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_40%,rgb(139_92_246/0.18),transparent_70%)]" />
      <div className="relative mx-auto grid h-full max-w-6xl content-center gap-10 px-[var(--gutter)] pb-14 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="ai-title invisible mb-5 font-mono text-xs tracking-[0.3em] text-[#b49cfb] opacity-0">{aiBoot.title}</p>
          <pre className="font-mono text-[clamp(0.68rem,1.4vw,0.9rem)] leading-relaxed text-[#a6abd6]">
            {aiBoot.log.map((l) => (
              <span key={l} className="ai-line invisible block opacity-0">
                {l}
              </span>
            ))}
          </pre>
          <p className="ai-result invisible mt-8 translate-y-3 font-display text-[clamp(1.6rem,4vw,3.25rem)] leading-tight opacity-0">
            {aiBoot.result.split("99.2%")[0]}
            <span className="text-[#22d3ee]">99.2%</span>
          </p>
          <p className="ai-ready invisible mt-3 font-mono text-xs tracking-[0.2em] text-[#b49cfb] uppercase opacity-0">{aiBoot.ready}</p>
        </div>
        <div className="hidden flex-col gap-8 md:flex">
          <figure className="ai-chart invisible opacity-0">
            <figcaption className="mb-2 flex justify-between font-mono text-xs text-[#a6abd6]">
              <span>training loss</span>
              <span className="ai-loss-val text-[#22d3ee]">2.310</span>
            </figcaption>
            <svg viewBox={`-4 -4 ${LW + 8} ${LH + 8}`} className="w-full">
              <path d={`M0,${LH} H${LW}`} stroke="rgb(166 171 214 / 0.25)" />
              <path d={`M0,0 V${LH}`} stroke="rgb(166 171 214 / 0.25)" />
              <path className="ai-loss-path" d={lossPath} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </figure>
          <svg viewBox={`0 0 ${W} ${H}`} className="ai-net invisible w-full opacity-0">
            {edges.map((e, i) => (
              <line key={i} className="ai-edge" x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} stroke="#8b5cf6" strokeWidth="0.8" opacity="0.08" />
            ))}
            {nodes.map((n, i) => (
              <circle
                key={i}
                className="ai-node"
                cx={n.x}
                cy={n.y}
                r="4"
                fill={n.li === LAYERS.length - 1 ? "#22d3ee" : "#b49cfb"}
                fillOpacity="0.15"
                stroke="#b49cfb"
                strokeWidth="1"
              />
            ))}
          </svg>
        </div>
      </div>
    </IntroShell>
  );
}
