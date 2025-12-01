import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import KailashLayout from "@/components/kailashlayout";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function CourseSuccessPage() {
  const router = useRouter();
  const { sessionId } = router.query;

  const [emailString, setEmailString] = useState<string | null>(null);
  const [detailsLoading, setDetailsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!router.isReady) return;

    if (!sessionId || Array.isArray(sessionId)) {
      router.replace("/");
      return;
    }

    const fetchSessionDetails = async () => {
      try {
        const res = await fetch(`/api/get-checkout-session?sessionId=${sessionId}`);

        if (res.ok) {
          const data = await res.json();
          setEmailString(data.email ?? null);
        }
      } catch (err) {
        console.error("Error fetching checkout session details:", err);
      } finally {
        setDetailsLoading(false);
      }
    };

    fetchSessionDetails();
  }, [router.isReady, sessionId, router]);

  if (!router.isReady || !sessionId || Array.isArray(sessionId)) {
    return <p>Loading...</p>;
  }

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="relative z-10 flex flex-col items-center px-4 pt-20 pb-12" style={{ paddingTop: "60px" }}>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Thank you for your purchase!
        </h1>

        <div className="bg-white p-6 rounded-md shadow text-center max-w-lg w-full">

          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Access Your Course
          </h2>
          {detailsLoading ? (
            <p className="text-sm text-gray-600 mb-4">Preparing your access…</p>
          ) : emailString ? (
            <>
              <p className="text-sm text-gray-700 mb-2">
                Your course access is linked to this email:
              </p>
              <p className="text-sm font-mono text-gray-900 mb-3">
                {emailString}
              </p>

              <p className="text-sm text-gray-600 mb-4">
                Log in or create an account using this email to access your course in the dashboard.
              </p>
            </>
          ) : (
            <>
              {/* Fallback — if email cannot be retrieved */}
              <p className="text-sm text-gray-700 mb-4">
                Log in or create an account using the email you used at checkout to access your course.
              </p>
            </>
          )}

          <button
            className="mt-2 px-6 py-2 font-semibold rounded-md bg-gray-800 text-white hover:bg-gray-700 transition-colors"
            onClick={() =>
              signIn("cognito", {
                callbackUrl: "/userdashboard",
              })
            }
          >
            Login / Create Account
          </button>

          <p className="mt-4 text-gray-600 text-sm">
            For any inquiries, please{" "}
            <Link href="/contact" className="underline">
              Contact Us
            </Link>.
          </p>
        </div>

        <button
          className="mt-6 px-6 py-2 font-semibold rounded-md bg-gray-700 text-white hover:bg-gray-600"
          onClick={() => router.push("/shop")}
        >
          Continue Shopping
        </button>
      </div>
    </KailashLayout>
  );
}
