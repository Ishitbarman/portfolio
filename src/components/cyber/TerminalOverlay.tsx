"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { profile, leadership } from "@/content/profile";
import { terminal } from "@/content/sides/cyber-story";
import type { SkillGroup } from "@/content/types";
import { useLenis } from "@/providers/LenisProvider";

export const OPEN_TERMINAL = "cyber:open-terminal";

export interface TerminalProject {
  name: string;
  slug: string;
  description: string;
  year: number;
}

type Line = { id: number; kind: "in" | "out" | "err" | "node"; text?: string; node?: ReactNode };

const COMMANDS: [string, string][] = [
  ["help", "list commands"],
  ["whoami", "who's behind the keyboard"],
  ["projects", "list security case files"],
  ["open <n>", "open case file n"],
  ["skills", "security toolkit"],
  ["resume", "download my resume"],
  ["contact", "ways to reach me"],
  ["surrender", "…you know you want to"],
  ["sudo <cmd>", "try your luck"],
  ["clear", "clear the screen"],
  ["exit", "close the terminal"],
];

function isTyping(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

/**
 * Cyber-side easter egg: press ` (or the hero button) for a fake terminal.
 * Accessible modal: role=dialog, focus kept inside, Esc closes and returns
 * focus to where it was.
 */
export function TerminalOverlay({ projects, skills }: { projects: TerminalProject[]; skills: SkillGroup[] }) {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const history = useRef<string[]>([]);
  const histIdx = useRef(-1);
  const nextId = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const lenis = useLenis();

  const print = useCallback((...ls: Omit<Line, "id">[]) => {
    setLines((prev) => [...prev, ...ls.map((l) => ({ ...l, id: nextId.current++ }))]);
  }, []);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  // global: ` toggles (unless typing somewhere), custom event opens
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "`" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTyping(e.target) && e.target !== input.current) return;
      e.preventDefault();
      setOpen((o) => {
        if (!o) returnFocus.current = document.activeElement as HTMLElement | null;
        return !o;
      });
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_TERMINAL, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_TERMINAL, show);
    };
  }, [show]);

  // open/close side effects (only on real changes, never on mount, so we
  // don't re-enable scrolling while the breach intro has it paused)
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    if (open) {
      lenis?.current?.stop();
      input.current?.focus();
    } else {
      lenis?.current?.start();
      returnFocus.current?.focus?.();
    }
  }, [open, lenis]);

  // first open: banner
  const greeted = useRef(false);
  useEffect(() => {
    if (open && !greeted.current) {
      greeted.current = true;
      print(...terminal.banner.map((t) => ({ kind: "out" as const, text: t })));
    }
  }, [open, print]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  const run = (raw: string) => {
    const cmdline = raw.trim();
    print({ kind: "in", text: cmdline });
    if (!cmdline) return;
    history.current.unshift(cmdline);
    histIdx.current = -1;
    const [cmd, ...args] = cmdline.split(/\s+/);
    switch (cmd.toLowerCase()) {
      case "help":
        print(...COMMANDS.map(([c, d]) => ({ kind: "out" as const, text: `  ${c.padEnd(12)} ${d}` })));
        break;
      case "whoami":
        print(
          { kind: "out", text: `${profile.name}: ${profile.role}, JSS Science and Technology University.` },
          ...leadership.map((r) => ({ kind: "out" as const, text: `  ${r.role} @ ${r.org} (${r.start} – ${r.end})` })),
          { kind: "out", text: profile.seeking },
        );
        break;
      case "projects":
      case "ls":
        if (!projects.length) print({ kind: "out", text: "No case files yet. Check back soon." });
        projects.forEach((p, i) =>
          print({ kind: "out", text: `  [${String(i + 1).padStart(2, "0")}] ${p.name} (${p.year}): ${p.description}` }),
        );
        if (projects.length) print({ kind: "out", text: "Type 'open <n>' to open a case file." });
        break;
      case "open": {
        const n = Number(args[0]);
        const p = projects[n - 1];
        if (!p) {
          print({ kind: "err", text: `open: no case file ${args[0] ?? ""}. Try 'projects'.` });
          break;
        }
        print({ kind: "out", text: `Opening ${p.name}…` });
        setOpen(false);
        router.push(`/projects/${p.slug}?from=cyber`);
        break;
      }
      case "skills":
        skills.forEach((g) => print({ kind: "out", text: `  ${g.group}: ${g.items.join(", ")}` }));
        break;
      case "resume": {
        print({ kind: "out", text: "Exfiltrating resume.pdf… (the legal kind)" });
        const a = document.createElement("a");
        a.href = profile.resume;
        a.download = "Ishit-Barman-Resume.pdf";
        a.click();
        break;
      }
      case "contact":
        print(
          { kind: "out", text: `  email     ${profile.email}` },
          ...profile.links.map((l) => ({ kind: "out" as const, text: `  ${l.label.toLowerCase().padEnd(9)} ${l.href}` })),
        );
        break;
      case "surrender":
        print(
          { kind: "out", text: terminal.surrender },
          {
            kind: "node",
            node: (
              <span className="flex flex-wrap gap-2 py-1">
                <a className="term-btn" href={`mailto:${profile.email}`}>
                  Email me
                </a>
                {profile.links.map((l) => (
                  <a key={l.label} className="term-btn" href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label} ↗
                  </a>
                ))}
              </span>
            ),
          },
        );
        break;
      case "sudo":
        print({ kind: "err", text: terminal.sudoReplies[(Math.random() * terminal.sudoReplies.length) | 0] });
        break;
      case "clear":
        setLines([]);
        break;
      case "exit":
      case "logout":
        setOpen(false);
        break;
      default:
        print({ kind: "err", text: terminal.unknown(cmd) });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      run(value);
      setValue("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const h = history.current;
      if (histIdx.current < h.length - 1) histIdx.current++;
      setValue(h[histIdx.current] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx.current > 0) histIdx.current--;
      else histIdx.current = -1;
      setValue(histIdx.current >= 0 ? history.current[histIdx.current] : "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = COMMANDS.map(([c]) => c.split(" ")[0]).find((c) => value && c.startsWith(value.toLowerCase()));
      if (match) setValue(match);
    }
  };

  // focus trap: keep Tab inside the dialog
  const onDialogKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    }
    if (e.key !== "Tab" || e.target === input.current) return;
    const f = dialog.current?.querySelectorAll<HTMLElement>("button, a[href], input");
    if (!f?.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[var(--z-overlay)] flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={close}>
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Terminal"
        onKeyDown={onDialogKey}
        onMouseDown={(e) => e.stopPropagation()}
        className="term flex h-[min(70svh,560px)] w-full max-w-3xl flex-col overflow-hidden rounded-[var(--radius)] border border-line bg-[#070707] font-mono text-sm shadow-[0_0_120px_rgb(229_55_43/0.25)]"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-2 text-xs tracking-[0.2em] text-muted uppercase">
          <span>ib-sec — {terminal.prompt.split(":")[0]}</span>
          <button type="button" onClick={close} className="rounded px-2 py-1 hover:text-fg" aria-label="Close terminal">
            esc ✕
          </button>
        </div>
        <div ref={scroller} data-lenis-prevent className="flex-1 overflow-y-auto px-4 py-3" onClick={() => input.current?.focus()} role="log" aria-live="polite">
          {lines.map((l) =>
            l.kind === "node" ? (
              <div key={l.id}>{l.node}</div>
            ) : (
              <pre
                key={l.id}
                className={`whitespace-pre-wrap break-words ${
                  l.kind === "in" ? "text-fg" : l.kind === "err" ? "text-accent-text" : "text-muted"
                }`}
              >
                {l.kind === "in" ? (
                  <>
                    <span className="text-accent-text">{terminal.prompt}</span> {l.text}
                  </>
                ) : (
                  l.text
                )}
              </pre>
            ),
          )}
          <label className="flex items-center gap-2 text-fg">
            <span className="shrink-0 text-accent-text">{terminal.prompt}</span>
            <span className="sr-only">Command</span>
            <input
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent text-base sm:text-sm caret-[var(--accent)] outline-none"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
