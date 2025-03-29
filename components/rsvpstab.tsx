import { useState, useEffect } from "react";
import LoadingSpinner from "./loadingspinner";

export default function RSVPsTab({ idToken }) {
  const [rsvps, setRsvps] = useState([]);
  const [filteredRsvps, setFilteredRsvps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterEvent, setFilterEvent] = useState("all");

  // Fetch all RSVPs from the API
  const fetchRsvps = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/eventrsvp`,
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
        throw new Error("Failed to fetch RSVPs");
      }

      const data = await response.json();
      // Assuming your API returns a response body like:
      // { body: "{\"rsvps\": [...] }" }
      const fetchedRsvps = JSON.parse(data.body).rsvps;
      setRsvps(fetchedRsvps);
      setFilteredRsvps(fetchedRsvps);
    } catch (error) {
      console.error("Error fetching RSVPs:", error);
      alert("Failed to fetch RSVPs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRsvps();
  }, []);

  // Create a distinct list of event names from RSVPs (for filtering)
  const eventTypes = ["all", ...Array.from(new Set(rsvps.map((r) => r.eventName)))];

  const handleFilterChange = (selectedEvent) => {
    setFilterEvent(selectedEvent);
    if (selectedEvent === "all") {
      setFilteredRsvps(rsvps);
    } else {
      setFilteredRsvps(rsvps.filter((r) => r.eventName === selectedEvent));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Event RSVPs</h1>

      {/* Filter Dropdown */}
      <div className="mb-6">
        <label className="mr-4 font-semibold">Filter by Event:</label>
        <select
          value={filterEvent}
          onChange={(e) => handleFilterChange(e.target.value)}
          className="border rounded px-4 py-2"
        >
          {eventTypes.map((eventType, index) => (
            <option key={index} value={eventType}>
              {eventType}
            </option>
          ))}
        </select>
      </div>

      {filteredRsvps.length === 0 ? (
        <p className="text-lg text-gray-500">No RSVPs to display.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {filteredRsvps.map((rsvp) => (
            <div
              key={rsvp.id}
              className="bg-white border rounded-lg p-4 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="grid grid-cols-2 gap-4">
                {/* Customer Details */}
                <div>
                  <h3 className="text-sm font-bold mb-2">Customer</h3>
                  <p>
                    <strong>Name:</strong> {rsvp.firstName} {rsvp.lastName}
                  </p>
                  <p>
                    <strong>Email:</strong> {rsvp.email}
                  </p>
                  {rsvp.discordUsername && (
                    <p>
                      <strong>Discord:</strong> {rsvp.discordUsername}
                    </p>
                  )}
                </div>

                {/* RSVP Details */}
                <div>
                  <h3 className="text-sm font-bold mb-2">Event Details</h3>
                  <p>
                    <strong>Event:</strong> {rsvp.eventName}
                  </p>
                  <p>
                    <strong>RSVP Time:</strong>{" "}
                    {new Date(rsvp.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
