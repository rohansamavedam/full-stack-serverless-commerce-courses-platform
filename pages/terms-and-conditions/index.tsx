import KailashLayout from "@/components/kailashlayout";

export default function TermsAndConditions() {
  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex justify-center px-4 py-12">
        <div className="w-full sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3">
          <h1 className="text-2xl font-bold mb-4">Terms and Conditions</h1>
          <p className="mb-4 text-sm">Effective Date: Jan 1, 2025</p>
          
          <h2 className="text-lg font-semibold mb-2">1. Use of Website</h2>
          <p className="mb-4">
            You must use this website for lawful purposes only. You agree not to engage in any activity that disrupts or interferes with the functionality of the website or compromises its security.
          </p>

          <h2 className="text-lg font-semibold mb-2">2. Intellectual Property</h2>
          <p className="mb-4">
            All content on this website, including text, images, videos, and design, is the intellectual property of Shiva Kailash Shambho. You may not reproduce, distribute, or modify any content without prior written consent.
          </p>

          <h2 className="text-lg font-semibold mb-2">3. Third-Party Links</h2>
          <p className="mb-4">
            Our website may contain links to external platforms like YouTube, Discord, Instagram, Facebook, and PayPal. We are not responsible for the content or privacy practices of these third-party platforms. Use these links at your own risk.
          </p>

          <h2 className="text-lg font-semibold mb-2">4. Limitation of Liability</h2>
          <p className="mb-4">
            We are not liable for any damages arising from the use or inability to use our website. We do not guarantee that the website will be error-free or uninterrupted.
          </p>

          <h2 className="text-lg font-semibold mb-2">5. Changes to Terms</h2>
          <p className="mb-4">
            We reserve the right to update or modify these terms at any time without prior notice. Any changes will be effective immediately upon posting. Please check this page periodically for updates.
          </p>

          <h2 className="text-lg font-semibold mb-2">6. Contact Us</h2>
          <p className="mb-4">
            If you have any questions about these Terms and Conditions, please contact us at:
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
