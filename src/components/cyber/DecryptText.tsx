"use client";

import { useEffect, useRef, type ElementType } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const GLYPHS = "!<>-_\\/[]{}=+*^?#%01ABCDEFXZ$&";

interface Props {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
  /** "view": when scrolled into view (once). "mount": right away. "event": on the named window event. */
  trigger?: "view" | "mount" | "event";
  eventName?: string;
  /** Total duration in ms. */
  duration?: number;
}

/**
 * Text that "decrypts": scrambled glyphs resolve left to right into the real
 * text. Each character keeps its real glyph in place (transparent until
 * revealed) with the scrambled glyph drawn over it, so layout never shifts.
 * Screen readers get the real text; reduced motion shows it immediately.
 */
export function DecryptText({ text, as = "span", className, id, trigger = "view", eventName, duration = 900 }: Props) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const chars = [...el.querySelectorAll<HTMLElement>(".dx-c")];
    if (prefersReducedMotion() || !chars.length) {
      el.dataset.dx = "done";
      return;
    }
    let raf = 0;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      el.dataset.dx = "run";
      const t0 = performance.now();
      let lastSwap = 0;
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const revealUpTo = Math.floor(p * chars.length * 1.15 - chars.length * 0.15);
        const swap = now - lastSwap > 45; // ~22 glyph changes/s: texture, not a flash
        if (swap) lastSwap = now;
        chars.forEach((c, i) => {
          if (i <= revealUpTo) {
            c.classList.add("dx-on");
          } else if (swap) {
            c.dataset.g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }
        });
        if (p < 1) raf = requestAnimationFrame(step);
        else el.dataset.dx = "done";
      };
      raf = requestAnimationFrame(step);
    };

    el.dataset.dx = "wait";
    chars.forEach((c) => (c.dataset.g = GLYPHS[(Math.random() * GLYPHS.length) | 0]));

    let io: IntersectionObserver | undefined;
    const onEvent = (e: Event) => {
      if ((e as CustomEvent<{ instant?: boolean }>).detail?.instant) {
        // intro not played or skipped: show the real text immediately
        started = true;
        cancelAnimationFrame(raf);
        chars.forEach((c) => c.classList.add("dx-on"));
        el.dataset.dx = "done";
        return;
      }
      run();
    };
    if (trigger === "mount") run();
    else if (trigger === "event" && eventName) {
      window.addEventListener(eventName, onEvent);
    } else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            run();
            io?.disconnect();
          }
        },
        { threshold: 0.4 },
      );
      io.observe(el);
    }
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      if (eventName) window.removeEventListener(eventName, onEvent);
    };
  }, [duration, trigger, eventName]);

  const words = text.split(/(\s+)/);
  const Tag = as;
  let k = 0;
  return (
    <Tag ref={root} className={`dx ${className ?? ""}`} id={id}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w) =>
          /^\s+$/.test(w) ? (
            w
          ) : (
            // keep each word together so wrapping matches the real text
            <span key={k++} className="whitespace-nowrap">
              {[...w].map((ch) => (
                <span key={k++} className="dx-c">
                  {ch}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </Tag>
  );
}
