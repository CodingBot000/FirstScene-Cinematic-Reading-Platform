import Link from "next/link";
import { NavigationIcon } from "@firstscene/ui/primitives";
import type { NavigationIconName } from "@firstscene/ui/primitives";

const destinations = {
  home: { href: "/", label: "홈" },
  discover: { href: "/discover", label: "탐색" },
  library: { href: "/library", label: "내 서재" },
  settings: { href: "/settings", label: "설정" },
} satisfies Record<NavigationIconName, { href: string; label: string }>;

export function NavigationLink({
  to,
  onNavigate,
}: {
  to: NavigationIconName;
  onNavigate?: (() => void) | undefined;
}) {
  const { href, label } = destinations[to];
  return (
    <Link
      href={href}
      prefetch={false}
      className="fs-navigation-icon"
      aria-label={label}
      title={label}
      {...(onNavigate ? { onNavigate } : {})}
    >
      <NavigationIcon name={to} />
    </Link>
  );
}
