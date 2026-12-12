/**
 * Soft page-enter fade for routes without a themed intro (project pages,
 * /profile). CSS only: works without JS, opacity only (never breaks pinned
 * sections), disabled with reduced motion. Side pages and the hub use their
 * own themed transitions + intros instead.
 */
export function PageEnter({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
