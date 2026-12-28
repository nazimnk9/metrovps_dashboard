import { cx } from ".";

// Official MetroVPS artwork, shown as is. Intrinsic size 2531×339.
const size = { width: 2531, height: 339 };

/** Picks the right wordmark for the current theme. */
export function Logo({ className }: { className?: string }) {
  return (
    <>
      <img src="/logo-for-light.png" alt="MetroVPS" {...size} className={cx("h-auto dark:hidden", className)} />
      <img src="/logo-for-dark.png" alt="MetroVPS" {...size} className={cx("hidden h-auto dark:block", className)} />
    </>
  );
}

/** For surfaces that are always dark. */
export function LogoOnDark({ className }: { className?: string }) {
  return <img src="/logo-for-dark.png" alt="MetroVPS" {...size} className={cx("h-auto", className)} />;
}

/** Cloud only, for the collapsed sidebar. */
export function LogoMark({ className }: { className?: string }) {
  return <img src="/logo-mark.png" alt="MetroVPS" width={512} height={512} className={className} />;
}
