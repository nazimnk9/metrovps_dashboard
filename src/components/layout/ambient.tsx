/** Fixed backdrop: hairline grid and two soft light washes. Decorative. */
export function Ambient() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-0 ambient-wash" />
    </div>
  );
}
