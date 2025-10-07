// pages/contact.tsx
import { useState } from "react";
import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";

export default function Contact() {
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Failed to send");
      setNotice({ type: "success", text: "Message sent! We’ll get back to you if needed." });
      setEmail("");
      setMessage("");
    } catch (err) {
      setNotice({ type: "error", text: err?.message || "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        <main className="flex-grow flex justify-center px-4 md:px-10 lg:px-20 py-10">
          <div className="w-full max-w-2xl">
            <form onSubmit={onSubmit} className="rounded-xl border border-gray-200 bg-white shadow-sm p-6 md:p-8 space-y-5">
              {notice && (
                <div
                  className={`text-sm rounded-md px-3 py-2 border ${
                    notice.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-rose-50 border-rose-200 text-rose-900"
                  }`}
                >
                  {notice.text}
                </div>
              )}

              <div className="flex flex-col">
                <label htmlFor="email" className="text-sm font-medium text-gray-800">
                  Your Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>

              <div className="flex flex-col">
                <label htmlFor="message" className="text-sm font-medium text-gray-800">
                  Your Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your query…"
                  className="mt-1 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>

              <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Please provide as much detail as possible. If needed, we will reach out to your email.
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className={`inline-flex items-center justify-center rounded-md text-white text-sm font-medium px-5 py-2.5 transition ${
                    submitting ? "bg-gray-500 cursor-not-allowed" : "bg-gray-900 hover:bg-black"
                  }`}
                >
                  {submitting ? "Sending…" : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </main>

        <Footer />
      </div>
    </KailashLayout>
  );
}
