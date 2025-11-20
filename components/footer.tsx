// components/footer.tsx
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="text-gray-600">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col items-center space-y-4 text-center">

        {/* --- Queries Section --- */}
        <p className="text-sm text-gray-900 text-soft-shadow">
          Queries?{" "}
          <Link
            href="/contact"
            className="text-gray-900 hover:underline underline-offset-2 transition text-soft-shadow"
          >
            Send us a message
          </Link>
          .
        </p>

        {/* --- Footer Links --- */}
        <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-800 text-soft-shadow">
          <Link
            href="/privacy-policy"
            className="hover:underline underline-offset-2 transition text-soft-shadow"
          >
            Privacy Policy
          </Link>
          <span className="text-gray-400">•</span>
          <Link
            href="/terms-and-conditions"
            className="hover:underline underline-offset-2 transition text-soft-shadow"
          >
            Terms & Conditions
          </Link>
        </div>

        {/* --- Footer Copy --- */}
        <p className="text-xs text-gray-700 text-soft-shadow">
          © {new Date().getFullYear()} Shiva Kailash Shambho. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
