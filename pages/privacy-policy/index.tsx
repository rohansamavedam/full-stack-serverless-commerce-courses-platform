import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import Link from "next/link";

export default function PrivacyPolicy() {
  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex justify-center px-4 py-12">
        <div className="w-full max-w-3xl">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Privacy Policy</h1>
          <p className="mb-8 text-sm text-gray-600">Effective Date: Oct 6, 2025</p>

          <h2 className="text-lg font-semibold mb-2">Overview</h2>
          <p className="mb-4 text-gray-800">
            This Privacy Policy describes how <strong>shivakailash.com</strong> (“we,” “our,” or “us”) collects, uses, 
            and protects your information when you visit or make use of our website and related services.
          </p>

          <h2 className="text-lg font-semibold mb-2">Information We Collect</h2>
          <ul className="list-disc pl-6 mb-4 space-y-2 text-gray-800">
            <li>
              <strong>Account &amp; Contact Information:</strong> When you create an account, make a purchase, or contact 
              us, we collect your name, email address, and any information you choose to provide.
            </li>
            <li>
              <strong>Usage Data:</strong> We may collect information such as browser type, device details, IP address, 
              and pages visited to improve the user experience.
            </li>
            <li>
              <strong>Cookies:</strong> We use essential cookies to maintain login sessions and site functionality. You 
              can disable cookies through your browser settings, though some features may not work properly.
            </li>
          </ul>

          <h2 className="text-lg font-semibold mb-2">How We Use Your Information</h2>
          <ul className="list-disc pl-6 mb-4 space-y-2 text-gray-800">
            <li>To operate and improve the website and its features.</li>
            <li>To manage your account and provide access to purchased content.</li>
            <li>To respond to messages sent through the contact form or email.</li>
            <li>To comply with legal requirements or prevent misuse of our services.</li>
          </ul>

          <h2 className="text-lg font-semibold mb-2">Data Storage &amp; Security</h2>
          <p className="mb-4 text-gray-800">
            We host our platform on reputable third-party cloud infrastructure with strong security controls. 
            All sign-ins, payments, and form submissions are encrypted. However, no method of transmission 
            over the Internet is completely secure, and we cannot guarantee absolute protection.
          </p>

          <h2 className="text-lg font-semibold mb-2">Third-Party Services</h2>
          <p className="mb-4 text-gray-800">
            We use select third-party providers for authentication, hosting, analytics, payments, and email delivery. 
            These partners process your data only as needed to support our services and are bound by confidentiality 
            and data protection agreements.
          </p>

          <h2 className="text-lg font-semibold mb-2">External Links</h2>
          <p className="mb-4 text-gray-800">
            Our site may include links to platforms like YouTube, Instagram, Discord, or PayPal. We are not responsible 
            for their privacy practices, so we recommend reviewing their individual privacy policies.
          </p>

          <h2 className="text-lg font-semibold mb-2">Your Rights</h2>
          <ul className="list-disc pl-6 mb-4 space-y-2 text-gray-800">
            <li>You may request access to or deletion of your personal data by contacting us.</li>
            <li>
              To submit a request or question, please{" "}
              <Link href="/contact" className="text-indigo-600 hover:underline">
                contact us
              </Link>
              .
            </li>
          </ul>

          <h2 className="text-lg font-semibold mb-2">Policy Updates</h2>
          <p className="mb-8 text-gray-800">
            We may revise this policy from time to time. The latest version will always be available on this page, 
            with the updated effective date.
          </p>
        </div>
      </div>

      <Footer />
    </KailashLayout>
  );
}
