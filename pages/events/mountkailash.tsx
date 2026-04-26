import { useState } from 'react';
import KailashLayout from '@/components/kailashlayout';

export default function KailashTrip() {
  const eventHighlights = [
    { label: 'Dates', value: 'August 31 to September 15, 2026' },
    { label: 'Duration', value: '16 days yatra' },
    { label: 'Route', value: 'Nepal & Tibet-Lhasa' },
    { label: 'Availability', value: 'Limited spaces available' },
  ];

  const supportDetails = [
    'Yatra organized by professional Mt. Kailash Mansarovar specialists.',
    'Loading and transport support provided throughout the journey.',
    'Highly trained tour guide support included during the yatra.',
  ];

  const contactDetails = [
    { name: 'Shalini Patel', phone: '+61 424 388 831' },
    { name: 'Shiva Shambho', phone: '+62 859 2639 7492' },
  ];

  const buildWhatsAppLink = (phone) => `https://wa.me/${phone.replace(/\D/g, '')}`;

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
      // Build the payload with a hard-coded eventName for this event
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        discordUsername: formData.discordUsername,
        eventName: "Mount Kailash - Summer 2026",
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
        // Handle duplicate registration without an alert:
        if (response.status === 409) {
          const errorResponse = await response.json();
          setRsvpMessage(errorResponse.error || "You're already registered to this event.");
          setIsSubmitted(true);
          return;
        } else {
          const errorResponse = await response.json();
          alert(errorResponse.error || "Failed to RSVP. Please try again.");
          return;
        }
      }

      // On success, set a success message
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
    const rsvpSection = document.querySelector('#rsvp');
    if (rsvpSection) {
      rsvpSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="bg-gradient-to-b from-sky-950 via-blue-950 to-black text-white min-h-screen flex flex-col">
        {/* Hero Section */}
        <div className="relative w-full min-h-screen flex items-center justify-center py-16">
          <img
            src="https://shivakailash-product-images.s3.us-east-1.amazonaws.com/uploads/kailashwide.jpg"
            alt="Mount Kailash"
            className="absolute inset-0 w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-sky-950/60 via-sky-950/55 to-black" />
          <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10">
            <div className="w-full py-10 md:py-14">
              <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-2 sm:px-4 lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] lg:gap-12 lg:px-6">
                <div className="text-center lg:text-left">
                  <p className="mb-4 inline-flex rounded-full border border-sky-300/30 bg-sky-400/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.25em] text-sky-100">
                    Mahakumbh Special • Kailash Yatra 2026
                  </p>
                  <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-7xl">
                    Mount Kailash Yatra 2026
                  </h1>
                  <p className="mt-4 max-w-3xl text-lg text-sky-50/90 md:text-xl">
                    A 16-day sacred journey through Nepal and Tibet-Lhasa for devotees preparing for an unforgettable Mount Kailash pilgrimage.
                  </p>
                  <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {eventHighlights.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-sky-200/10 bg-sky-950/20 p-4 text-left backdrop-blur-[2px]"
                      >
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-200/70">
                          {item.label}
                        </p>
                        <p className="mt-2 text-lg font-bold text-white">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex justify-center lg:justify-start">
                    {!isSubmitted ? (
                      <a
                        href="#rsvp"
                        onClick={handleRSVPClick}
                        className="inline-flex items-center justify-center rounded-full bg-sky-600 px-8 py-3 pt-4 font-bold text-white transition-colors hover:bg-sky-500"
                      >
                        Reserve Your Spot
                      </a>
                    ) : (
                      <p className="bg-green-600 inline-block px-6 py-3 pt-4 rounded-full">
                        {rsvpMessage}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  <div className="rounded-[1.75rem] border border-sky-200/10 bg-sky-950/18 p-6 backdrop-blur-[2px]">
                    <h2 className="text-2xl font-bold text-white">
                      Trip support included
                    </h2>
                    <ul className="mt-5 space-y-3 text-left text-base text-sky-50/90">
                      {supportDetails.map((detail) => (
                        <li key={detail} className="flex items-start gap-3">
                          <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-cyan-300" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-[1.75rem] border border-amber-200/15 bg-amber-300/8 p-6 text-left backdrop-blur-[2px]">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-100/90">
                      Limited space
                    </p>
                    <p className="mt-2 text-base text-white">
                      Details will be shared directly with registered participants. Reserve early to secure availability.
                    </p>
                  </div>

                  <div className="rounded-[1.75rem] border border-sky-200/10 bg-slate-950/22 p-6 backdrop-blur-[2px]">
                    <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-200/75">
                      Contact on WhatsApp
                    </p>
                    <p className="mt-2 text-base text-sky-50/85">
                      Message the organizers for itinerary details, preparation guidance, and current availability.
                    </p>
                    <div className="mt-5 grid gap-3">
                      {contactDetails.map((contact) => (
                        <a
                          key={contact.phone}
                          href={buildWhatsAppLink(contact.phone)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-4 rounded-2xl border border-sky-200/10 bg-slate-900/30 px-4 py-4 text-left transition-colors hover:border-sky-300/30 hover:bg-slate-900/45"
                        >
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366]">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              className="h-6 w-6 fill-white"
                            >
                              <path d="M19.05 4.91A9.82 9.82 0 0 0 12.03 2C6.62 2 2.2 6.4 2.2 11.84c0 1.74.45 3.44 1.31 4.94L2 22l5.37-1.4a9.8 9.8 0 0 0 4.66 1.18h.01c5.4 0 9.8-4.4 9.8-9.83 0-2.63-1.03-5.1-2.79-6.84Zm-7.02 15.2h-.01a8.15 8.15 0 0 1-4.15-1.14l-.3-.18-3.19.83.85-3.11-.2-.32A8.17 8.17 0 0 1 3.88 11.84c0-4.5 3.66-8.17 8.16-8.17 2.18 0 4.23.85 5.76 2.39a8.1 8.1 0 0 1 2.36 5.78c0 4.5-3.66 8.17-8.15 8.17Zm4.47-6.1c-.24-.12-1.43-.71-1.65-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.93-1.18-.71-.63-1.2-1.41-1.34-1.65-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.79-.2-.47-.4-.41-.54-.42h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 1.99s.86 2.29.98 2.45c.12.16 1.68 2.57 4.07 3.6.57.25 1.02.4 1.37.51.58.18 1.1.15 1.52.09.46-.07 1.43-.58 1.63-1.13.2-.55.2-1.02.14-1.13-.06-.1-.22-.16-.46-.28Z" />
                            </svg>
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold uppercase tracking-[0.18em] text-sky-200/75">
                              {contact.name}
                            </span>
                            <span className="mt-1 block text-lg font-bold text-white">
                              {contact.phone}
                            </span>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RSVP Section */}
        {!isSubmitted && (
          <div
            id="rsvp"
            className="relative z-10 overflow-hidden border-t border-sky-200/10 bg-gradient-to-b from-black via-sky-950/70 to-black px-4 py-16 sm:px-6 lg:px-10"
          >
            <div className="mx-auto w-full max-w-3xl">
              <div className="flex flex-col gap-8">
                <div className="text-center">
                  {/* <p className="inline-flex rounded-full border border-sky-300/25 bg-sky-400/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.25em] text-sky-100">
                    Reserve Your Spot
                  </p> */}
                  <h2 className="mt-5 text-3xl font-bold tracking-tight text-white md:text-4xl">
                    Join the Kailash Yatra 2026 list
                  </h2>
                  {/* <p className="mt-4 text-base text-sky-50/80 md:text-lg">
                    Register now to receive detailed travel information, preparation guidance, and next updates as availability is confirmed.
                  </p> */}
                  {/* <div className="mt-8">
                    <div className="rounded-2xl border border-sky-200/10 bg-sky-950/18 p-4 text-left backdrop-blur-[2px]">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-200/70">
                        What happens next
                      </p>
                      <p className="mt-2 text-base font-semibold text-white">
                        Details are shared directly with registered participants
                      </p>
                    </div>
                  </div> */}
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="rounded-[1.75rem] border border-sky-200/10 bg-slate-950/22 p-6 shadow-xl shadow-black/20 backdrop-blur-[2px] sm:p-7"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="firstName" className="mb-2 block text-sm font-semibold uppercase tracking-[0.16em] text-sky-100/85">
                        First Name
                      </label>
                      <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-sky-200/10 bg-slate-900/35 px-4 py-3 text-white focus:border-sky-400/70 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="lastName" className="mb-2 block text-sm font-semibold uppercase tracking-[0.16em] text-sky-100/85">
                        Last Name
                      </label>
                      <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-sky-200/10 bg-slate-900/35 px-4 py-3 text-white focus:border-sky-400/70 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label htmlFor="email" className="mb-2 block text-sm font-semibold uppercase tracking-[0.16em] text-sky-100/85">
                      Email Address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-sky-200/10 bg-slate-900/35 px-4 py-3 text-white focus:border-sky-400/70 focus:outline-none"
                    />
                  </div>
                  <div className="mt-4">
                    <label htmlFor="discordUsername" className="mb-2 block text-sm font-semibold uppercase tracking-[0.16em] text-sky-100/85">
                      WhatsApp Number
                    </label>
                    <input
                      id="discordUsername"
                      name="discordUsername"
                      type="text"
                      value={formData.discordUsername}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-sky-200/10 bg-slate-900/35 px-4 py-3 text-white focus:border-sky-400/70 focus:outline-none"
                    />
                    <p className="mt-2 text-sm text-sky-100/55">
                      Include the full country code so we can reach you on WhatsApp.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 flex w-full items-center justify-center rounded-xl bg-sky-700 py-3 font-bold text-white transition-colors hover:bg-sky-600"
                  >
                    {loading ? "Submitting..." : "RSVP"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-auto py-8 text-center bg-black text-gray-400">
        </footer>
      </div>
    </KailashLayout>
  );
}
