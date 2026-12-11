"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/lab", label: "Ghost Lab" },
  { href: "/arena", label: "Arena" },
  { href: "/my-ghosts", label: "My Ghosts" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/proof/1", label: "Proof Inspector", match: "/proof" },
];

export default function SiteNav() {
  const path = usePathname();
  return (
    <nav aria-label="Primary">
      {links.map((link) => {
        const active = link.match
          ? path.startsWith(link.match)
          : path === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
