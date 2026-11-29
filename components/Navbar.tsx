"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import ThemeToggle from "./ThemeToggle";
import { useNavContrast } from "@/hooks/useNavContrast";
import { ISLANDS, WA_LINK } from "@/data/site";

type ActiveItem = "home" | "dest" | "gallery" | "about" | null;

export default function Navbar() {
  const navbarRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [destOpen, setDestOpen] = useState(false);
  const [active, setActive] = useState<ActiveItem>(null);

  useNavContrast(navbarRef);

  /* tutup menu dengan Escape atau klik di luar */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    function onClick(e: MouseEvent) {
      const target = e.target as Node;
      const navlinks = document.getElementById("navlinks");
      const hamburger = document.getElementById("hamburger");
      const dropdown = document.getElementById("destDropdown");
      if (navlinks?.classList.contains("is-open") && !navlinks.contains(target) && !hamburger?.contains(target)) {
        setMenuOpen(false);
      }
      if (dropdown && !dropdown.contains(target)) setDestOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  function pick(item: ActiveItem) {
    setActive(item);
    setMenuOpen(false);
  }

  function toggleDest(e: ReactMouseEvent) {
    e.stopPropagation();
    const willOpen = !destOpen;
    setDestOpen(willOpen);
    setActive(willOpen ? "dest" : null);
  }

  const cls = (item: ActiveItem) => "navlink" + (active === item ? " is-active" : "");

  return (
    <header className="navbar" id="navbar" ref={navbarRef}>
      <div className="container navbar__inner">
        <Link href="/#home" className="brand" onClick={() => pick("home")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/images/Logo%20Gradient.png" alt="Logo RFA" className="brand__mark" />
          <span className="brand__text">
            <strong>RFA TRIP PULAU SERIBU</strong>
            <small>Island, made easy</small>
          </span>
        </Link>

        <nav className={"navlinks" + (menuOpen ? " is-open" : "")} id="navlinks" aria-label="Navigasi utama">
          <Link href="/#home" className={cls("home")} onClick={() => pick("home")}>Home</Link>

          <div className="nav-dropdown" id="destDropdown">
            <button
              type="button"
              className={"navlink navlink--dropdown" + (destOpen || active === "dest" ? " is-active" : "")}
              id="destToggle"
              onClick={toggleDest}
            >
              Destination
              <svg className="navlink__chevron" width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className={"nav-dropdown__panel" + (destOpen ? " is-open" : "")} id="destPanel">
              {ISLANDS.map((island) => (
                <Link
                  key={island.key}
                  href={island.href}
                  data-island={island.key}
                  onClick={() => {
                    setDestOpen(false);
                    pick("dest");
                  }}
                >
                  {island.name}
                </Link>
              ))}
            </div>
          </div>

          <Link href="/#gallery" className={cls("gallery")} onClick={() => pick("gallery")}>Galeri</Link>
          <Link href="/#private-trip" className={cls("about")} onClick={() => pick("about")}>About Us</Link>
        </nav>

        <div className="navbar__actions">
          <ThemeToggle />
          <a href={WA_LINK} className="btn btn--dark navbar__book">Book now</a>
          <button
            className={"hamburger" + (menuOpen ? " is-open" : "")}
            id="hamburger"
            type="button"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-controls="navlinks"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
