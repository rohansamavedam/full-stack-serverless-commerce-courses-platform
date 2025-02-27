import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import Image from "next/image";
// React icons for social media
import {
  FaYoutube,
  FaInstagram,
  FaFacebook,
  FaTwitter,
  FaDiscord,
  FaPaypal,
} from "react-icons/fa";
import { useBanner } from "@/context/bannerContext";

export default function About() {
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";
  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        {/* Main content area (flex-grow) */}
        <div className="flex-grow px-4 py-12">
          {/* Smaller max width */}
          <div className="mx-auto max-w-4xl">
            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {/* Left Image (1/3) */}
              <div className="relative w-full h-64">
                <Image
                  src="https://shivakailash-coaching-images.s3.us-east-1.amazonaws.com/uploads/shivaperfectsize.jpg"
                  alt="Shiva Kailash"
                  fill
                  className="rounded shadow-md object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              {/* Right Text (2/3) */}
              <div className="md:col-span-2 flex flex-col justify-center">
                <h1 className="text-2xl font-bold mb-4">Shiva</h1>
                <p className="text-gray-700 leading-relaxed">
                  Shiva Kailash Shambho is a spiritual teacher guiding seekers toward enlightenment. 
                  His journey began at 19 with a Vipassana retreat. Compelled by this calling, he 
                  traveled across North America and Southeast Asia, meditating in Buddhist monasteries.
                  In 2019, he was initiated into Shambhavi Mahamudra by Sadhguru, revealing the depth of Sadhguru’s mastery. 
                  In 2023, his pilgrimage to Mount Kailash marked the pinnacle of his spiritual journey.
                </p>
              </div>
            </div>

            {/* Leo */}
            {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="relative w-full h-64">
                <Image
                  src="https://shivakailash-coaching-images.s3.us-east-1.amazonaws.com/uploads/leo-szied.jpg"
                  alt="Leo"
                  fill
                  className="rounded shadow-md object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              <div className="md:col-span-2 flex flex-col justify-center">
                <h1 className="text-2xl font-bold mb-4">Leo</h1>
                <p className="text-gray-700 leading-relaxed">
                  Leo is a top digital strategist and the driving force behind the UK’s largest Instagram influencer network, 
                  reaching 127 million global followers. He has led major campaigns for brands like Gary Vaynerchuk’s K-Swiss 
                  sneaker launch and Daniel Wellington’s explosive rise to 4.2 million followers. His expertise has fueled 
                  the success of FashionNova, ClickFunnels, and the Rich Dad Company.
                </p>
              </div>
            </div> */}

            {/* Krishna */}
            {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="relative w-full h-64">
                <Image
                  src="https://shivakailash-coaching-images.s3.us-east-1.amazonaws.com/uploads/rohusized.jpg"
                  alt="Krishna"
                  fill
                  className="rounded shadow-md object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              <div className="md:col-span-2 flex flex-col justify-center">
                <h1 className="text-2xl font-bold mb-4">Krishna</h1>
                <p className="text-gray-700 leading-relaxed">
                  Krishna, the visionary behind this website, is deeply committed to spiritual exploration and self-mastery. 
                  In 2024, he journeyed through Nepal with Shiva, spending significant time at the Linga 
                  Bhairavi Temple in Kathmandu, immersing himself in intense spiritual practices. 
                  He was initiated into Shambhavi Mahamudra at the Isha Yoga Center in Coimbatore and is a devoted follower of Sadhguru.
                </p>
              </div>
            </div> */}

            {/* Social Links Section */}
            <div className="mt-8 p-6">
              <h2 className="text-xl font-bold mb-4 text-center">Connect</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {/* YouTube */}
                <a
                  href="https://youtube.com/@ShivaKailashShambho?sub_confirmation=1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center p-4 bg-white rounded-md shadow hover:shadow-md transition-shadow"
                >
                  <FaYoutube size={28} className="text-red-600 mb-2" />
                  <h3 className="font-semibold">YouTube</h3>
                  <p className="text-xs text-center text-gray-600 mt-1">
                    Watch videos and subscribe
                  </p>
                </a>

                {/* Instagram */}
                <a
                  href="https://instagram.com/shivakailashshambho/profilecard/?igsh=ZjV3bXJvY2hzc2Zh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center p-4 bg-white rounded-md shadow hover:shadow-md transition-shadow"
                >
                  <FaInstagram size={28} className="text-pink-500 mb-2" />
                  <h3 className="font-semibold">Instagram</h3>
                  <p className="text-xs text-center text-gray-600 mt-1">
                    Follow daily insights
                  </p>
                </a>

                {/* Twitter (X) */}
                <a
                  href="https://x.com/KailashShambho"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center p-4 bg-white rounded-md shadow hover:shadow-md transition-shadow"
                >
                  <FaTwitter size={28} className="text-blue-500 mb-2" />
                  <h3 className="font-semibold">Twitter (X)</h3>
                  <p className="text-xs text-center text-gray-600 mt-1">
                    Latest news &amp; updates
                  </p>
                </a>

                {/* Facebook */}
                <a
                  href="https://facebook.com/profile.php?id=100059174971132&mibextid=JRoKGi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center p-4 bg-white rounded-md shadow hover:shadow-md transition-shadow"
                >
                  <FaFacebook size={28} className="text-blue-700 mb-2" />
                  <h3 className="font-semibold">Facebook</h3>
                  <p className="text-xs text-center text-gray-600 mt-1">
                    Connect with the community
                  </p>
                </a>

                {/* PayPal */}
                <a
                  href="https://paypal.me/ShivaShambhoKailash"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center p-4 bg-white rounded-md shadow hover:shadow-md transition-shadow"
                >
                  <FaPaypal size={28} className="text-gray-500 mb-2" />
                  <h3 className="font-semibold">PayPal</h3>
                  <p className="text-xs text-center text-gray-600 mt-1">
                    Support our work
                  </p>
                </a>

                {/* Discord */}
                <a
                  href="https://discord.gg/d6RMetxwM4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center p-4 bg-white rounded-md shadow hover:shadow-md transition-shadow"
                >
                  <FaDiscord size={28} className="text-indigo-600 mb-2" />
                  <h3 className="font-semibold">Discord</h3>
                  <p className="text-xs text-center text-gray-600 mt-1">
                    Join our group
                  </p>
                </a>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </KailashLayout>
  );
}
