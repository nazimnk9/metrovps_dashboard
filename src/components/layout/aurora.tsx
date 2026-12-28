/** Slow-moving brand-blue light behind the glass. Decorative. */
export function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute left-[5%] top-[6%] size-[45vmax] animate-aurora rounded-full bg-brand-sky/45 blur-[90px] dark:bg-brand-sky/15" />
      <div className="absolute -top-[10%] right-[4%] size-[40vmax] animate-aurora rounded-full bg-brand/30 blur-[90px] [animation-delay:-4s] dark:bg-brand/25" />
      <div className="absolute -bottom-[20%] left-[32%] size-[38vmax] animate-aurora rounded-full bg-[#7ee8ff]/45 blur-[90px] [animation-delay:-8s] dark:bg-[#0043b8]/30" />
    </div>
  );
}
