import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";

export default function About() {
  return (
    <KailashLayout isOpacityEnabled={true}>
      {/* Use flex-col and min-h-screen to push the footer to bottom */}
      <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 85.02px)' }}>
        {/* Main content area (flex-grow) */}
        <div className="flex-grow">
          <div className="flex justify-center px-4 py-12">
            <div className="w-full sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3">
              <h1 className="text-2xl font-bold mb-6">About</h1>
              <p className="mb-8">
                I make videos towards the well-being of humankind.
              </p>

              <h2 className="text-lg font-semibold mb-4">Links</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-md font-medium">YouTube</h3>
                  <a
                    href="https://youtube.com/@ShivaKailashShambho?sub_confirmation=1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    youtube.com/@ShivaKailashShambho?sub_confirmation=1
                  </a>
                </div>
                <div>
                  <h3 className="text-md font-medium">Discord</h3>
                  <a
                    href="https://discord.gg/d6RMetxwM4"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    discord.gg/d6RMetxwM4
                  </a>
                </div>
                <div>
                  <h3 className="text-md font-medium">Instagram</h3>
                  <a
                    href="https://instagram.com/shivakailashshambho/profilecard/?igsh=ZjV3bXJvY2hzc2Zh"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    instagram.com/shivakailashshambho/profilecard/?igsh=ZjV3bXJvY2hzc2Zh
                  </a>
                </div>
                <div>
                  <h3 className="text-md font-medium">Facebook</h3>
                  <a
                    href="https://facebook.com/profile.php?id=100059174971132&mibextid=JRoKGi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    facebook.com/profile.php?id=100059174971132&mibextid=JRoKGi
                  </a>
                </div>
                <div>
                  <h3 className="text-md font-medium">PayPal</h3>
                  <a
                    href="https://paypal.me/ShivaShambhoKailash"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    paypal.me/ShivaShambhoKailash
                  </a>
                </div>
                <div>
                  <h3 className="text-md font-medium">X</h3>
                  <a
                    href="https://x.com/KailashShambho"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    x.com/KailashShambho
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </KailashLayout>
  );
}
