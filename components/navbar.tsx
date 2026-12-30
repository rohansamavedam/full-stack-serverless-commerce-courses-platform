import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { Menu, X } from "lucide-react";
import { SITE_FEATURES } from "@/config/siteFeatures";

const navigationLinks = [
  { href: "/about", label: "About", enabled: true },
  { href: "/consultation", label: "Coaching", enabled: SITE_FEATURES.coaching },
  { href: "/courses", label: "Courses", enabled: SITE_FEATURES.courses },
  { href: "/donate", label: "Donate", enabled: true },
  { href: "/events", label: "Events", enabled: SITE_FEATURES.events },
  { href: "/shop", label: "Shop", enabled: true },
].filter(({ enabled }) => enabled);

function CustomerAuthControls({ onNavigate }: { onNavigate: () => void }) {
  const { data: session, status } = useSession();

  if (status === "loading") return null;

  return session ? (
    <>
      <Link href="/userdashboard" className="text-sm" onClick={onNavigate}>
        My Account
      </Link>
      <p>|</p>
      <button onClick={() => signOut({ callbackUrl: "/" })} className="text-sm">
        Sign Out
      </button>
    </>
  ) : (
    <button
      onClick={() => signIn("cognito", { callbackUrl: "/userdashboard" })}
      className="text-sm"
    >
      Sign In
    </button>
  );
}

export default function Navbar() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  const isActive = (path: string) => {
    if (path === "/") {
      return router.pathname === path ? "underline text-sm" : "text-sm";
    }
    return router.pathname.startsWith(path) ? "underline text-sm" : "text-sm";
  };

  return (
    <header className="top-0 z-50">
      <nav className="container mx-auto flex items-center justify-between px-3 py-5">
        {/* Left: Logo and Title */}
        <div className="flex items-center space-x-6 font-futura-light">
          <img
            alt="Shiva Kailash Logo"
            height={50}
            width={60}
            src="/shivakailash.jpg"
            className="rounded-md"
          />
          <Link href="/" className={isActive("/")} onClick={closeMenu}>
            Shiva Kailash Shambho
          </Link>
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden lg:flex space-x-6 ml-[-160px] font-futura-light">
          {navigationLinks.map(({ href, label }) => (
            <Link key={href} href={href} className={isActive(href)} onClick={closeMenu}>
              {label}
            </Link>
          ))}
        </div>

        {/* Right: Auth + Burger Menu */}
        <div className="flex shrink-0 items-center space-x-4 font-futura-light">
          {/* Auth Button */}
          {SITE_FEATURES.customerSignIn && <CustomerAuthControls onNavigate={closeMenu} />}

          {/* Burger Menu */}
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-md text-gray-800 lg:hidden"
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Dropdown Menu for Small Screens */}
      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!isMenuOpen}
        className="py-4 font-futura-light lg:hidden"
      >
        {navigationLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`flex min-h-11 items-center justify-center px-3 py-2 ${isActive(href)}`}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
