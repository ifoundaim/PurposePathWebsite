"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import RainbowFlowText from "@/components/RainbowFlowText";
import purposePathMark from "@/public/brand/purposepath-mark-transparent.png";

const navLinks = [
  { label: "Portfolio", href: "/#portfolio" },
  { label: "Hymn", href: "/#hymn" },
  { label: "Principles", href: "/#principles" },
  { label: "RouteForge", href: "/illustration-market" },
  { label: "VESSEL", href: "/vessel/" },
  { label: "Capabilities", href: "/services" },
  { label: "Philanthropy", href: "/philanthropy/" },
  { label: "Contact", href: "/contact-us" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link className="nav-logo" href="/" aria-label="PurposePath home">
          <Image
            className="nav-logo-mark"
            src={purposePathMark}
            alt=""
            width={46}
            height={46}
            priority
          />
          <span className="nav-logo-wordmark">PurposePath</span>
        </Link>
        <nav className="nav-links">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel={link.href.startsWith("http") ? "noreferrer" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="nav-links">
          <Link className="button menu-surface" href="/contact-us">
            <RainbowFlowText className="button-label" text="BUILD WITH US" />
          </Link>
        </div>
        <button
          className="menu-button"
          type="button"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <RainbowFlowText className="menu-label" text="Menu" />
        </button>
      </div>
      <div className={`container mobile-menu ${menuOpen ? "open" : ""}`}>
        {navLinks.map((link) => (
          <Link
            key={`${link.href}-mobile`}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            target={link.href.startsWith("http") ? "_blank" : undefined}
            rel={link.href.startsWith("http") ? "noreferrer" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
