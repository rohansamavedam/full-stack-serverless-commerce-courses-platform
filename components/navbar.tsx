import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useShop } from '@/context/ShopContext';
import SideCart from './sidecart';

export default function Navbar() {
  const router = useRouter();
  const { cart, toggleCart } = useShop();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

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
          <Link href="/" className={isActive("/")}>
            Shiva Kailash Shambho
          </Link>
          {/* <span className="text-sm">Shiva Kailash Shambho</span> */}
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden md:flex space-x-6 ml-[-140px]">
          <Link href="/about" className={isActive("/about")}>
            About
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
            onClick={toggleCart}
          >
            Cart ({totalItems})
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
      <SideCart />
    </header>
  );
}
