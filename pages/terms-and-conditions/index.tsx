import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import Link from "next/link";

export default function TermsAndConditions() {
  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex justify-center px-4 py-12">
        <div className="w-full max-w-3xl">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            Terms &amp; Conditions
          </h1>
          <p className="mb-8 text-sm text-gray-600">Effective Date: Oct 6, 2025</p>

          {/* 1. Use of Website */}
          <h2 className="text-lg font-semibold mb-2">1. Use of Website</h2>
          <p className="mb-4 text-gray-800">
            By accessing or using <strong>shivakailash.com</strong> (the “Site”), you agree to comply
            with these Terms and all applicable laws. You must not use the Site for any unlawful,
            harmful, or disruptive activities, including attempts to gain unauthorized access to
            our systems or data.
          </p>

          {/* 2. Accounts & Access */}
          <h2 className="text-lg font-semibold mb-2">2. Accounts &amp; Access</h2>
          <p className="mb-4 text-gray-800">
            Some areas of the Site may require you to create an account. You are responsible for
            maintaining the confidentiality of your login credentials and all activities under your
            account. If you suspect unauthorized use, please contact us immediately.
          </p>

          {/* 3. Purchases & Content Access */}
          <h2 className="text-lg font-semibold mb-2">3. Purchases &amp; Content Access</h2>
          <p className="mb-4 text-gray-800">
            When you purchase a course or digital product, you are granted personal, lifetime access
            to the purchased material for your individual use. Sharing, reselling, or redistributing
            content without written permission is strictly prohibited.
          </p>

          {/* 4. Intellectual Property */}
          <h2 className="text-lg font-semibold mb-2">4. Intellectual Property</h2>
          <p className="mb-4 text-gray-800">
            All materials on this Site—including text, videos, images, code, graphics, and branding—
            are the intellectual property of <strong>Shiva Kailash</strong> and protected by
            copyright and trademark laws. You may not copy, reproduce, or modify any content without
            explicit prior consent.
          </p>

          {/* 5. Third-Party Links */}
          <h2 className="text-lg font-semibold mb-2">5. Third-Party Links</h2>
          <p className="mb-4 text-gray-800">
            Our Site may include links to third-party platforms (e.g., YouTube, Instagram, Discord,
            PayPal). We are not responsible for the content or privacy practices of these external
            sites. Visiting them is at your own discretion.
          </p>

          {/* 6. Disclaimer */}
          <h2 className="text-lg font-semibold mb-2">6. Disclaimer</h2>
          <p className="mb-4 text-gray-800">
            All content provided on this Site is for educational and informational purposes only.
            While we strive to ensure accuracy, we make no warranties regarding completeness,
            reliability, or suitability of the content. You use the Site and its materials at your
            own risk.
          </p>

          {/* 7. Limitation of Liability */}
          <h2 className="text-lg font-semibold mb-2">7. Limitation of Liability</h2>
          <p className="mb-4 text-gray-800">
            To the fullest extent permitted by law, <strong>Shiva Kailash</strong> and its affiliates
            shall not be liable for any indirect, incidental, or consequential damages arising out of
            your use or inability to use the Site, even if we have been advised of the possibility of
            such damages.
          </p>

          {/* 8. Changes to Terms */}
          <h2 className="text-lg font-semibold mb-2">8. Changes to These Terms</h2>
          <p className="mb-4 text-gray-800">
            We reserve the right to modify or update these Terms at any time. Changes will take
            effect upon posting on this page, with the updated effective date. Your continued use of
            the Site indicates acceptance of the revised Terms.
          </p>

          {/* 9. Contact */}
          <h2 className="text-lg font-semibold mb-2">9. Contact</h2>
          <p className="text-gray-800">
            For questions about these Terms, please contact us at:{" "}
            <a
              href="mailto:shivakailash114@gmail.com"
              className="text-indigo-600 hover:underline"
            >
              shivakailash114@gmail.com
            </a>{" "}
            or via our{" "}
            <Link href="/contact" className="text-indigo-600 hover:underline">
              contact page
            </Link>
            .
          </p>
        </div>
      </div>

      <Footer />
    </KailashLayout>
  );
}
