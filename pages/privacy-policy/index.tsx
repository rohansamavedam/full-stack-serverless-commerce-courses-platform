import KailashLayout from "@/components/kailashlayout";

export default function PrivacyPolicy() {
  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex justify-center px-4 py-12">
        <div className="w-full sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3">
          <h1 className="text-2xl font-bold mb-4">Privacy Policy</h1>
          <p className="mb-4 text-sm">Effective Date: Jan 1, 2025</p>
          
          <h2 className="text-lg font-semibold mb-2">Information We Collect</h2>
          <ul className="list-disc pl-6 mb-4">
            <li>
              <strong>Personal Information:</strong> We may collect your name, email address, and other contact details when you voluntarily provide them, such as through checkout.
            </li>
            <li>
              <strong>Non-Personal Information:</strong> We may collect general usage data such as browser type, device information, and pages visited to improve our website’s functionality.
            </li>
          </ul>

          <h2 className="text-lg font-semibold mb-2">How We Use Your Information</h2>
          <ul className="list-disc pl-6 mb-4">
            <li>To respond to your inquiries or requests.</li>
            <li>To improve our website and user experience.</li>
          </ul>

          <h2 className="text-lg font-semibold mb-2">Sharing Your Information</h2>
          <p className="mb-4">
            We do not sell or share your personal information with third parties. However, we may share your information when required by law or when necessary to protect our rights.
          </p>

          <h2 className="text-lg font-semibold mb-2">Security</h2>
          <p className="mb-4">
            We implement appropriate security measures to protect your personal information. However, no method of transmission over the internet is completely secure, and we cannot guarantee absolute security.
          </p>

          <h2 className="text-lg font-semibold mb-2">External Links</h2>
          <p className="mb-4">
            Our website contains links to third-party platforms like YouTube, Discord, Instagram, Facebook, and PayPal. We are not responsible for the privacy practices of these platforms. Please review their respective privacy policies.
          </p>

          <h2 className="text-lg font-semibold mb-2">Cookies</h2>
          <p className="mb-4">
            We may use cookies to enhance your browsing experience. You can adjust your browser settings to decline cookies, but this may affect your use of certain features on the website.
          </p>

          <h2 className="text-lg font-semibold mb-2">Changes to This Policy</h2>
          <p className="mb-4">
            We may update this privacy policy from time to time. Any changes will be reflected on this page with an updated effective date.
          </p>

          <h2 className="text-lg font-semibold mb-2">Contact Us</h2>
          <p className="mb-4">
            If you have any questions about this Privacy Policy, please contact us at:
          </p>
          <p className="mb-4">
            <strong>Email:</strong>{" "}
            <a href="mailto:shivakailash114@gmail.com" className="text-blue-500 hover:underline">
              shivakailash114@gmail.com
            </a>
          </p>
        </div>
      </div>
    </KailashLayout>
  );
}
