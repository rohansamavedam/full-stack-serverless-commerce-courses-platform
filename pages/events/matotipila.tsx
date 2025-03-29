import { useState } from 'react';
import KailashLayout from '@/components/kailashlayout';

export default function Matotiplia() {
  // Local state for the RSVP form
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    discordUsername: '', // optional field
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Build the payload. We add a hard-coded eventName corresponding to this page.
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        discordUsername: formData.discordUsername,
        eventName: "Mato Tipila - Summer 2025", // adjust as needed
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/eventrsvp`,
        {
          method: "POST",
          headers: {
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        // For duplicate registration, set the message instead of alerting
        if (response.status === 409) {
          const errorResponse = await response.json();
          setRsvpMessage(errorResponse.error || "You're already registered to this event.");
          setIsSubmitted(true);
          return;
        } else {
          // For other errors, you might still want to alert or handle differently
          const errorResponse = await response.json();
          alert(errorResponse.error || "Failed to RSVP. Please try again.");
          return;
        }
      }

      // If successful, set the success message
      setRsvpMessage("Thanks for your RSVP!");
      setIsSubmitted(true);
    } catch (error) {
      console.error("Error during RSVP:", error);
      alert("An error occurred while processing your RSVP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRSVPClick = (e) => {
    e.preventDefault();
    const rsvpSection = document.querySelector("#rsvp");
    if (rsvpSection) {
      rsvpSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <KailashLayout isOpacityEnabled={true}>
      {/* Main container with dark, mystical theme */}
      <div className="bg-gradient-to-b from-gray-900 to-black text-white min-h-screen flex flex-col">
        {/* Hero Section */}
        <div className="relative w-full h-screen flex items-center justify-center">
          <img
            src="https://shivakailash-product-images.s3.us-east-1.amazonaws.com/uploads/matotiplawide.jpg"
            alt="Mato Tipila (Devils Tower)"
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-70" />
          <div className="relative z-10 flex flex-col items-center text-center px-4">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
              Mato Tipila - Summer 2025
            </h1>
            <p className="max-w-xl text-lg md:text-xl mb-10">
              Embark on a mystical journey to the heart of Devils Tower in the summer of 2025 with Shiva Kailash Shambho.
            </p>
            {!isSubmitted ? (
              <a
                href="#rsvp"
                onClick={handleRSVPClick}
                className="inline-flex items-center justify-center bg-blue-700 hover:bg-blue-600 text-white font-bold py-3 px-8 pt-4 rounded-full shadow-lg transition-colors"
              >
                RSVP Now!
              </a>
            ) : (
              <p className="bg-green-600 inline-block px-6 py-3 pt-4 rounded-full">
                {rsvpMessage}
              </p>
            )}
          </div>
        </div>

        {/* RSVP Section */}
        {!isSubmitted && (
          <div id="rsvp" className="relative z-10 py-16 px-4 md:px-20 lg:px-40 bg-black">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-8">
              Reserve Your Spot
            </h2>
            <p className="max-w-2xl mx-auto text-center text-gray-300 mb-12">
              We’ll send you updates as details unfold. Enter your info below to secure your spot.
            </p>
            <form
              onSubmit={handleSubmit}
              className="max-w-md mx-auto bg-gray-800 rounded-lg p-6 space-y-4 shadow-xl"
            >
              <div>
                <label htmlFor="firstName" className="block mb-2 font-semibold">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 rounded-md bg-gray-900 border border-gray-700 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block mb-2 font-semibold">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 rounded-md bg-gray-900 border border-gray-700 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="email" className="block mb-2 font-semibold">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 rounded-md bg-gray-900 border border-gray-700 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="discordUsername" className="block mb-2 font-semibold">
                  Discord Username (optional)
                </label>
                <input
                  id="discordUsername"
                  name="discordUsername"
                  type="text"
                  value={formData.discordUsername}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-md bg-gray-900 border border-gray-700 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-700 hover:bg-blue-600 text-white py-2 rounded-md font-bold transition-colors flex items-center justify-center"
              >
                {loading ? "Submitting..." : "RSVP"}
              </button>
            </form>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-auto py-8 text-center bg-black text-gray-400">
          <p className="text-sm">More details coming soon.</p>
        </footer>
      </div>
    </KailashLayout>
  );
}
