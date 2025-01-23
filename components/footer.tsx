import Link from "next/link";

export default function Footer() {
  return (
    <footer className="text-gray-800 py-6">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
        {/* Left Section: Branding */}
        <div className="mb-4 md:mb-0 text-center md:text-left">
          <h3 className="text-sm">
            © {new Date().getFullYear()} Shiva Kailash Shambho
          </h3>
        </div>

        {/* Center Section: Links */}
        <div className="flex flex-col md:flex-row gap-6 text-center md:text-right">
          <Link href="/about" className="text-sm hover:underline transition">
            About
          </Link>
          <Link href="/privacy-policy" className="text-sm hover:underline transition">
            Privacy Policy
          </Link>
          <Link href="/terms-and-conditions" className="text-sm hover:underline transition">
            Terms & Conditions
          </Link>
          <Link href="/donate" className="text-sm hover:underline transition">
            Donate
          </Link>
        </div>

        {/* Right Section: Contact */}
        <div className="text-sm flex items-center text-center md:text-right">
          <p className="text-gray-500">Contact: </p>
          <a
            href="mailto:shivakailash114@gmail.com"
            className="hover:underline ml-2"
          >
            shivakailash114@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}
