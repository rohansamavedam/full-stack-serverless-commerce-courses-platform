import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useState } from 'react';

export default function Navbar() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === "/") {
      return router.pathname === path ? "underline text-sm" : "text-sm";
    }
    return router.pathname.startsWith(path) ? "underline text-sm" : "text-sm";
  };
  
  return (
    <header className="bg-white sticky top-0 z-50">
      <nav className="container mx-auto flex items-center justify-between px-3 py-5">
        {/* Left: Logo and Title */}
        <div className="flex items-center space-x-6">
          <Image
            alt="Shiva Kailash Logo"
            height={50}
            width={60}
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
          <button
            className="text-sm"
            onClick={() => setIsCartOpen(!isCartOpen)}
          >
            Cart (1)
          </button>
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

      {/* Cart Side Tab */}
      <div
        className={`fixed top-0 right-0 h-full bg-white shadow-lg transform ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        } transition-transform duration-300 ease-in-out z-50 w-80`}
      >
        <div className="flex items-center bg-black justify-between px-4 py-4">
          <h2 className="text-lg font-bold text-white">Cart</h2>
          <button
            className="text-white"
            onClick={() => setIsCartOpen(false)}
          >
            ✕
          </button>
        </div>
        <div className="p-4">
          <p>No items in the cart yet.</p>
        </div>
      </div>
    </header>
  );
}
