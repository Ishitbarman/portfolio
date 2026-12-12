"use client";

/** "Print / Save as PDF" for the full profile (printing always uses the light theme). */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print-hide rounded-full border border-line px-5 py-2.5 text-sm hover:border-fg"
    >
      Print / Save as PDF
    </button>
  );
}
