import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useState } from 'react';

export default function Navbar() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isActive = (path: string) => {
    return router.pathname === path ? "underline text-sm" : "text-sm";
  };

  return (
    <header className="bg-white sticky top-0 z-50">
      <nav className="container mx-auto flex items-center justify-between px-3 py-5">
        {/* Left: Logo and Title */}
        <div className="flex items-center space-x-6">
          <Image
            alt="Shiva Kailash Logo"
            height={60}
            width={50}
            src="/shivakailash.jpg"
            className="rounded-md"
          />
          <span className="text-sm">Shiva Kailash Shambho</span>
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden md:flex space-x-6 ml-[-140px]">
          <Link href="/" className={isActive("/")}>
            Home
          </Link>
          <Link href="/shop" className={isActive("/shop")}>
            Shop
          </Link>
          <Link href="/consultation" className={isActive("/consultation")}>
            Consultation
          </Link>
        </div>

        {/* Right: Cart and Burger Menu */}
        <div className="flex items-center space-x-4">
          <Link href="/cart" className="text-sm">
            Cart (1)
          </Link>
          {/* Burger Menu */}
          <button
            className="md:hidden text-gray-800"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            ☰
          </button>
        </div>
      </nav>

      {/* Dropdown Menu for Small Screens */}
      {isMenuOpen && (
        <div className="flex flex-col items-center py-4 md:hidden space-y-2">
          <Link href="/" className={isActive("/")}>
            Home
          </Link>
          <Link href="/shop" className={isActive("/shop")}>
            Shop
          </Link>
          <Link href="/consultation" className={isActive("/consultation")}>
            Consultation
          </Link>
        </div>
      )}
    </header>
  );
}
