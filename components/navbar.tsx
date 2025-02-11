import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useShop } from '@/context/shopContext';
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
            // quality={100}
          />
          <Link href="/" className={isActive("/")}>
            Shiva Kailash Shambho
          </Link>
          {/* <span className="text-sm">Shiva Kailash Shambho</span> */}
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden lg:flex space-x-6 ml-[-160px] font-futura-light">
          <Link href="/about" className={isActive("/about") + "text-md"}>
            About Us
          </Link>
          <Link href="/shop" className={isActive("/shop") + "text-md"}>
            Shop
          </Link>
          <Link href="/consultation" className={isActive("/consultation") + "text-md"}>
            Coaching
          </Link>
          <Link href="/exclusive-videos" className={isActive("/exclusive-videos") + "text-md"}>
            Wisdom
          </Link>
          <Link href="/events" className={isActive("/events") + "text-md"}>
            Events
          </Link>
          <Link href="/donate" className={isActive("/donate") + "text-md"}>
            Donate
          </Link>
        </div>

        {/* Right: Cart and Burger Menu */}
        <div className="flex items-center space-x-4 font-futura-light">
          <button
            className="text-sm"
            onClick={toggleCart}
          >
            Cart ({totalItems})
          </button>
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
            About Us
          </Link>
          <Link href="/shop" className={isActive("/shop")}>
            Shop
          </Link>
          <Link href="/consultation" className={isActive("/consultation")}>
            Coaching
          </Link>
          <Link href="/exclusive-videos" className={isActive("/exclusive-videos")}>
            Wisdom
          </Link>
          <Link href="/events" className={isActive("/events")}>
            Events
          </Link>
          <Link href="/donate" className={isActive("/donate")}>
            Donate
          </Link>
        </div>
      )}

      {/* Cart Side Tab */}
      <SideCart />
    </header>
  );
}
