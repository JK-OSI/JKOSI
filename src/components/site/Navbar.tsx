"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/cx";
import Icon from "@/components/ui/Icon";
import MobileMenu from "./MobileMenu";
import SearchBox from "./SearchBox";
import { GITHUB_URL, isTypingTarget, NAV_LINKS, type NavKey } from "./links";

export type { NavKey } from "./links";

export default function Navbar({ active }: { active?: NavKey }) {
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key !== "/" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        isTypingTarget(e.target)
      )
        return;
      const input = searchRef.current;
      // Below lg the desktop search is display:none; leave "/" alone there.
      if (
        !input ||
        getComputedStyle(input.closest("form") ?? input).display === "none"
      )
        return;
      e.preventDefault();
      input.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-bg/72 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 font-display text-[17px] font-bold tracking-tight text-fg"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.webp"
              alt=""
              width={28}
              height={28}
              className="size-7 object-contain"
            />
            JKOSI
          </Link>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((l) => (
                <li key={l.key}>
                  <Link
                    href={l.href}
                    aria-current={active === l.key ? "page" : undefined}
                    className={cx(
                      "rounded-lg px-3 py-2 text-sm transition-colors",
                      active === l.key ? "text-fg" : "text-muted hover:text-fg",
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2.5">
            <SearchBox
              ref={searchRef}
              id="nav-search"
              showHint
              className="hidden w-[220px] lg:block"
            />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden size-9 place-items-center rounded-[9px] border border-line-strong text-base text-muted transition-colors hover:text-fg md:grid"
            >
              <Icon name="github" label="GitHub" />
            </a>
            <Link
              href="/join"
              aria-current={active === "join" ? "page" : undefined}
              className="hidden rounded-[9px] bg-accent px-4 py-2 text-sm font-semibold text-[#140a05] transition-colors hover:bg-[#ff7d45] md:inline-flex"
            >
              Join Us
            </Link>
            <button
              ref={toggleRef}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => (open ? close() : setOpen(true))}
              className="grid size-10 place-items-center rounded-[9px] border border-line-strong text-xl text-fg md:hidden"
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      {/* Outside the header: its backdrop-filter would trap a fixed child inside the 64px bar. */}
      <MobileMenu open={open} onClose={close} active={active} />
    </>
  );
}
