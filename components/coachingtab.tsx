import { useState, useEffect } from "react";
import AddCoaching from "./addcoaching";
import LoadingSpinner from "./loadingspinner";

export default function CoachingTab({ idToken }) {
  const [coachings, setCoachings] = useState([]);
  const [selectedCoaching, setSelectedCoaching] = useState(null);
  const [editedCoaching, setEditedCoaching] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deletingCoachingId, setDeletingCoachingId] = useState(null);

  // Fetch all coachings
  const fetchCoachings = async () => {
    try {
      setFetching(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/coachings`,
        {
          method: "GET",
          headers: {
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch coachings");
      }

      const data = await response.json();
      const fetchedCoachings = JSON.parse(data.body).coachings;

      setCoachings(fetchedCoachings);
      if (fetchedCoachings.length > 0) {
        setSelectedCoaching(fetchedCoachings[0]);
        setEditedCoaching(fetchedCoachings[0]); // Set the first coaching as the default
      }
    } catch (error) {
      console.error("Error fetching coachings:", error);
    } finally {
      setFetching(false);
    }
  };

  // Handle coaching field change
  const handleFieldChange = (field, value) => {
    setEditedCoaching((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Update coaching
  const handleUpdateCoaching = async () => {
    if (!selectedCoaching) return;

    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/coaching`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: selectedCoaching.id, ...editedCoaching }),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to update coaching: ${errorResponse.error}`);
      }

      alert("Coaching updated successfully!");
      setEditedCoaching({});
      await fetchCoachings();
    } catch (error) {
      console.error("Error updating coaching:", error);
      alert("Failed to update coaching. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Delete coaching
  const handleDeleteCoaching = async () => {
    if (!selectedCoaching || !window.confirm("Are you sure you want to delete this coaching?")) {
      return;
    }

    setDeletingCoachingId(selectedCoaching.id);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/coaching`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: selectedCoaching.id }),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to delete coaching: ${errorResponse.error}`);
      }

      alert("Coaching deleted successfully!");
      await fetchCoachings();
    } catch (error) {
      console.error("Error deleting coaching:", error);
      alert("Failed to delete coaching. Please try again.");
    } finally {
      setDeletingCoachingId(null);
    }
  };

  useEffect(() => {
    fetchCoachings();
  }, []);

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  const getFieldValue = (field) =>
    editedCoaching[field] ?? selectedCoaching?.[field] ?? "";

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 p-6 gap-6">
      {/* Add Coaching Button */}
      <div className="flex justify-end">
        <AddCoaching idToken={idToken} />
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Sidebar - Coaching List */}
        <div className="w-full md:w-1/3 bg-white rounded-lg shadow-lg p-4">
          <h2 className="text-xl font-bold mb-4">Coachings</h2>

          <ul className="divide-y divide-gray-200">
            {coachings.map((coaching) => (
              <li
                key={coaching.id}
                onClick={() => {
                  setSelectedCoaching(coaching);
                  setEditedCoaching(coaching); // Ensure editedCoaching initializes with the selected coaching's fields
                }}
                className={`p-4 cursor-pointer hover:bg-gray-100 ${
                  selectedCoaching?.id === coaching.id ? "bg-gray-200" : ""
                }`}
              >
                <h3 className="text-sm font-bold">{coaching.title}</h3>
                <p className="text-sm text-gray-600">${coaching.price.toFixed(2)}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Sidebar - Coaching Details */}
        <div className="w-full md:w-2/3 bg-white rounded-lg shadow-lg p-6">
          {selectedCoaching ? (
            <>
              <h2 className="text-xl font-bold mb-4">Coaching Details</h2>

              {/* Coaching Images */}
              <div className="mb-6">
                <div className="flex gap-4">
                  {selectedCoaching.imageUrls.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-16 h-16 object-cover rounded-lg border"
                    />
                  ))}
                </div>
              </div>

              {/* Editable Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold">Title</label>
                  <input
                    type="text"
                    value={getFieldValue("title")}
                    onChange={(e) => handleFieldChange("title", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold">Price</label>
                  <input
                    type="number"
                    value={getFieldValue("price")}
                    onChange={(e) => handleFieldChange("price", parseFloat(e.target.value))}
                    className="w-full border px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold">Description</label>
                  <textarea
                    value={getFieldValue("description")}
                    onChange={(e) => handleFieldChange("description", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg"
                    rows={3}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold">Refund Policy</label>
                  <textarea
                    value={getFieldValue("refundPolicy")}
                    onChange={(e) => handleFieldChange("refundPolicy", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg"
                    rows={2}
                  ></textarea>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={handleUpdateCoaching}
                  className={`px-4 py-2 rounded-lg ${
                    Object.keys(editedCoaching).length > 0 ? "bg-blue-500 text-white" : "bg-gray-300 text-gray-500"
                  }`}
                  disabled={loading || Object.keys(editedCoaching).length === 0}
                >
                  {loading ? "Updating..." : "Update"}
                </button>

                <button
                  onClick={handleDeleteCoaching}
                  className="px-4 py-2 rounded-lg bg-red-500 text-white"
                  disabled={deletingCoachingId === selectedCoaching.id}
                >
                  {deletingCoachingId === selectedCoaching.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </>
          ) : (
            <p className="text-lg text-gray-500">Select a coaching to view details.</p>
          )}
        </div>
      </div>
    </div>
  );
}
