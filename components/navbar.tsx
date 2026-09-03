import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { SITE_FEATURES } from "@/config/siteFeatures";

function CustomerAuthControls() {
  const { data: session, status } = useSession();

  if (status === "loading") return null;

  return session ? (
    <>
      <Link href="/userdashboard" className="text-sm">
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
          <Link href="/" className={isActive("/")}>
            Shiva Kailash Shambho
          </Link>
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden lg:flex space-x-6 ml-[-160px] font-futura-light">
          <Link href="/about" className={isActive("/about") + " text-md"}>
            About
          </Link>
          {SITE_FEATURES.coaching && (
            <Link href="/consultation" className={isActive("/consultation") + " text-md"}>
              Coaching
            </Link>
          )}
          {SITE_FEATURES.courses && (
            <Link href="/courses" className={isActive("/courses") + " text-md"}>
              Courses
            </Link>
          )}
          <Link href="/donate" className={isActive("/donate") + " text-md"}>
            Donate
          </Link>
          {SITE_FEATURES.events && (
            <Link href="/events" className={isActive("/events") + " text-md"}>
              Events
            </Link>
          )}
          <Link href="/shop" className={isActive("/shop") + " text-md"}>
            Shop
          </Link>
        </div>

        {/* Right: Auth + Burger Menu */}
        <div className="flex items-center space-x-4 font-futura-light">
          {/* Auth Button */}
          {SITE_FEATURES.customerSignIn && <CustomerAuthControls />}

          {/* Burger Menu */}
          <button
            className="lg:hidden text-gray-800"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            ☰
          </button>
        </div>
      </nav>

      {/* Dropdown Menu for Small Screens */}
      {isMenuOpen && (
        <div className="flex flex-col items-center py-4 lg:hidden space-y-2 font-futura-light">
          <Link href="/about" className={isActive("/about")}>
            About
          </Link>
          {SITE_FEATURES.coaching && (
            <Link href="/consultation" className={isActive("/consultation")}>
              Coaching
            </Link>
          )}
          {SITE_FEATURES.courses && (
            <Link href="/courses" className={isActive("/courses")}>
              Courses
            </Link>
          )}
          <Link href="/donate" className={isActive("/donate")}>
            Donate
          </Link>
          {SITE_FEATURES.events && (
            <Link href="/events" className={isActive("/events")}>
              Events
            </Link>
          )}
          <Link href="/shop" className={isActive("/shop")}>
            Shop
          </Link>
        </div>
      )}
    </header>
  );
}
