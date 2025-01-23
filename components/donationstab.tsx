import { useState, useEffect } from "react";
import LoadingSpinner from "./loadingspinner";

export default function DonationsTab({ idToken }) {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all donations
  const fetchDonations = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/donations`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch donations");
      }

      const data = await response.json();
      const fetchedDonations = JSON.parse(data.body).donations;

      // Sort donations by createdAt in descending order
      const sortedDonations = fetchedDonations.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setDonations(sortedDonations);
    } catch (error) {
      console.error("Error fetching donations:", error);
      alert("Failed to fetch donations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Donations</h1>

      {donations.length === 0 ? (
        <p className="text-lg text-gray-500">No donations to display.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {donations.map((donation) => (
            <div
              key={donation.id}
              className="bg-white border rounded-lg p-4 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="grid grid-cols-3 gap-4 items-start">
                {/* Donation Details */}
                <div>
                  <h3 className="text-sm font-bold mb-2">Donation Details</h3>
                  <p>
                    <strong>Donation ID:</strong> {donation.id}
                  </p>
                  <p>
                    <strong>Created At:</strong>{" "}
                    {new Date(donation.createdAt).toLocaleString()}
                  </p>
                </div>

                {/* Customer Details */}
                <div>
                  <h3 className="text-sm font-bold mb-2">Customer Details</h3>
                  <p>
                    <strong>Name:</strong> {donation.customerDetails.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {donation.customerDetails.email}
                  </p>
                </div>

                {/* Amount and Note */}
                <div>
                  <h3 className="text-sm font-bold mb-2">Amount</h3>
                  <p>${donation.amount} {donation.currency.toUpperCase()}</p>
                  <h3 className="text-sm font-bold mb-2">Note</h3>
                  <p>{donation.note || "No note provided."}</p>
                </div>
              </div>
              <div>
                <p>
                  <strong>Session ID:</strong> {donation.sessionId}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
