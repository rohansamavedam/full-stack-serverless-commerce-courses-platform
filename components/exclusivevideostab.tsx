import { useState, useEffect } from "react";
import AddExclusiveVideo from "./addexclusivevideo";
import CountdownTimer from "./countdowntimer";
import LoadingSpinner from "./loadingspinner";

// Define the Video type
interface Video {
  id: string;
  title: string;
  cost: number;
  duration: string;
  description: string;
  refundPolicy: string;
  privateVideoUrl: string;
  thumbnailUrls: string[];
  endDate?: string; // Optional endDate
}

export default function ExclusiveVideosTab({ idToken }: { idToken: string }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [editedVideo, setEditedVideo] = useState<Partial<Video>>({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deletingVideoId, setDeletingVideoId] = useState<string | null>(null);

  // Fetch all exclusive videos
  const fetchVideos = async () => {
    try {
      setFetching(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/videos`,
        {
          method: "GET",
          headers: {
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch exclusive videos");
      }

      const data = await response.json();
      const fetchedVideos: Video[] = JSON.parse(data.body).videos;

      setVideos(fetchedVideos);
      if (fetchedVideos.length > 0) {
        setSelectedVideo(fetchedVideos[0]);
        setEditedVideo(fetchedVideos[0]);
      }
    } catch (error) {
      console.error("Error fetching exclusive videos:", error);
    } finally {
      setFetching(false);
    }
  };

  // Handle video field change
  const handleFieldChange = (field: keyof Video, value: string | number) => {
    setEditedVideo((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Update video
  const handleUpdateVideo = async () => {
    if (!selectedVideo) return;

    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/video`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: selectedVideo.id, ...editedVideo }),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to update video: ${errorResponse.error}`);
      }

      alert("Exclusive video updated successfully!");
      await fetchVideos();
    } catch (error) {
      console.error("Error updating exclusive video:", error);
      alert("Failed to update exclusive video. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Delete video
  const handleDeleteVideo = async () => {
    if (!selectedVideo || !window.confirm("Are you sure you want to delete this exclusive video?")) {
      return;
    }

    setDeletingVideoId(selectedVideo.id);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/video`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: selectedVideo.id }),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to delete video: ${errorResponse.error}`);
      }

      alert("Exclusive video deleted successfully!");
      await fetchVideos();
    } catch (error) {
      console.error("Error deleting exclusive video:", error);
      alert("Failed to delete exclusive video. Please try again.");
    } finally {
      setDeletingVideoId(null);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const getFieldValue = (field: keyof Video) =>
    editedVideo[field] ?? selectedVideo?.[field] ?? "";

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 p-6 gap-6">
      {/* Add Exclusive Video Button */}
      <div className="flex justify-end">
        <AddExclusiveVideo idToken={idToken} />
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Sidebar - Video List */}
        <div className="w-full md:w-1/3 bg-white rounded-lg shadow-lg p-4">
          <h2 className="text-xl font-bold mb-4">Exclusive Videos</h2>

          <ul className="divide-y divide-gray-200">
            {videos.map((video) => (
              <li
                key={video.id}
                onClick={() => {
                  setSelectedVideo(video);
                  setEditedVideo(video);
                }}
                className={`p-4 cursor-pointer hover:bg-gray-100 ${
                  selectedVideo?.id === video.id ? "bg-gray-200" : ""
                }`}
              >
                <h3 className="text-sm font-bold">{video.title}</h3>
                <p className="text-sm text-gray-600">${video.cost.toFixed(2)}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Sidebar - Video Details */}
        <div className="w-full md:w-2/3 bg-white rounded-lg shadow-lg p-6">
          {selectedVideo ? (
            <>
              <h2 className="text-xl font-bold mb-4">Video Details</h2>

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
                  <label className="block text-sm font-bold">Cost</label>
                  <input
                    type="number"
                    value={getFieldValue("cost")}
                    onChange={(e) =>
                      handleFieldChange("cost", parseFloat(e.target.value) || 0)
                    }
                    className="w-full border px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold">Duration</label>
                  <input
                    type="text"
                    value={getFieldValue("duration")}
                    onChange={(e) => handleFieldChange("duration", e.target.value)}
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

                <div>
                  <label className="block text-sm font-bold">Video URL</label>
                  <input
                    type="text"
                    value={getFieldValue("privateVideoUrl")}
                    onChange={(e) => handleFieldChange("privateVideoUrl", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold">End Date</label>
                  {selectedVideo.endDate ? (
                    <CountdownTimer
                      endDate={selectedVideo.endDate}
                      shortForm={false}
                      onTimerEnd={() => {}}
                    />
                  ) : (
                    <p className="text-sm text-gray-500">No end date set</p>
                  )}
                  <input
                    type="datetime-local"
                    value={
                      getFieldValue("endDate")
                        ? new Date(getFieldValue("endDate") as string)
                            .toISOString()
                            .slice(0, -1)
                        : ""
                    }
                    onChange={(e) => handleFieldChange("endDate", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg mt-2"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={handleUpdateVideo}
                  className={`px-4 py-2 text-sm rounded-lg ${
                    loading ? "bg-gray-300 text-gray-500" : "bg-blue-500 text-white"
                  }`}
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Update"}
                </button>

                <button
                  onClick={handleDeleteVideo}
                  className={`px-4 py-2 text-sm rounded-lg ${
                    deletingVideoId === selectedVideo.id
                      ? "bg-gray-400 text-white"
                      : "bg-red-500 text-white"
                  }`}
                  disabled={deletingVideoId === selectedVideo.id}
                >
                  {deletingVideoId === selectedVideo.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </>
          ) : (
            <p className="text-lg text-gray-500">Select a video to view details.</p>
          )}
        </div>
      </div>
    </div>
  );
}
