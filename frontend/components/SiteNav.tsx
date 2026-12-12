"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = {
  href: string;
  label: string;
  short?: string;
  match?: string;
};

const links: NavLink[] = [
  { href: "/lab", label: "Ghost Lab" },
  { href: "/arena", label: "Arena" },
  { href: "/my-ghosts", label: "My Ghosts" },
  { href: "/leaderboard", label: "Leaderboard" },
  {
    href: "/proof/2",
    label: "Proof Inspector",
    short: "Proofs",
    match: "/proof",
  },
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
            {link.short ? (
              <>
                <span className="nav-full">{link.label}</span>
                <span className="nav-short">{link.short}</span>
              </>
            ) : (
              link.label
            )}
          </Link>
        );
      })}
    </nav>
  );
}
