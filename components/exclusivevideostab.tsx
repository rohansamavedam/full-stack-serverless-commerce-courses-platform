import { useState, useEffect } from "react";
import AddExclusiveVideo from "./addexclusivevideo";
import CountdownTimer from "./countdowntimer";
import LoadingSpinner from "./loadingspinner";

export default function ExclusiveVideosTab({ idToken }) {
  const [videos, setVideos] = useState([]);
  const [editedVideos, setEditedVideos] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deletingVideoId, setDeletingVideoId] = useState(null);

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
      const fetchedVideos = JSON.parse(data.body).videos;

      setVideos(fetchedVideos);
    } catch (error) {
      console.error("Error fetching exclusive videos:", error);
    } finally {
      setFetching(false);
    }
  };

  // Handle video field change
  const handleFieldChange = (id, field, value) => {
    setEditedVideos((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  // Update video
  const handleUpdateVideo = async (id) => {
    setLoading(true);
    const videoUpdate = editedVideos[id];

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
          body: JSON.stringify({ id, ...videoUpdate }),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to update video: ${errorResponse.error}`);
      }

      alert("Exclusive video updated successfully!");
      setEditedVideos((prev) => {
        const newEditedVideos = { ...prev };
        delete newEditedVideos[id];
        return newEditedVideos;
      });
      await fetchVideos();
    } catch (error) {
      console.error("Error updating exclusive video:", error);
      alert("Failed to update exclusive video. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Delete video
  const handleDeleteVideo = async (id) => {
    if (!window.confirm("Are you sure you want to delete this exclusive video?")) {
      return;
    }

    setDeletingVideoId(id);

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
          body: JSON.stringify({ id }),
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

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Add Exclusive Video */}
      <div className="mb-8 flex justify-end">
        <AddExclusiveVideo idToken={idToken} />
      </div>

      {/* Exclusive Videos List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => {
          const editedVideo = editedVideos[video.id] || {};
          const isEdited = Object.keys(editedVideo).length > 0;

          return (
            <div
              key={video.id}
              className="bg-white border rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow relative"
            >
              {/* Thumbnail */}
              <div className="flex flex-col items-center mb-4">
                <img
                  src={video.thumbnailUrls[0]}
                  alt={video.title}
                  className="w-36 h-36 object-cover rounded-lg mb-2"
                />
                <div className="flex gap-2">
                  {video.thumbnailUrls.slice(1).map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-10 h-10 object-cover rounded shadow"
                    />
                  ))}
                </div>
              </div>

              {/* Editable Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-600">Title</label>
                  <input
                    type="text"
                    value={editedVideo.title || video.title}
                    onChange={(e) =>
                      handleFieldChange(video.id, "title", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">Cost</label>
                  <input
                    type="number"
                    value={editedVideo.cost || video.cost}
                    onChange={(e) =>
                      handleFieldChange(video.id, "cost", parseFloat(e.target.value) || 0)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">Duration</label>
                  <input
                    value={editedVideo.duration || video.duration}
                    onChange={(e) =>
                      handleFieldChange(video.id, "duration", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">Description</label>
                  <textarea
                    value={editedVideo.description || video.description}
                    onChange={(e) =>
                      handleFieldChange(video.id, "description", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                    rows={3}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">
                    Refund Policy
                  </label>
                  <textarea
                    value={editedVideo.refundPolicy || video.refundPolicy}
                    onChange={(e) =>
                      handleFieldChange(video.id, "refundPolicy", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                    rows={2}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">Video URL</label>
                  <input
                    value={editedVideo.privateVideoUrl || video.privateVideoUrl}
                    onChange={(e) =>
                      handleFieldChange(video.id, "privateVideoUrl", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">End Date</label>
                  {video.endDate ? (
                    <>
                      <p className="text-sm text-gray-500">
                        Current: {new Date(video.endDate).toLocaleString()}
                      </p>
                      <CountdownTimer
                        endDate={video.endDate}
                        shortForm={false}
                        onTimerEnd={() => {}}
                      />
                    </>
                  ) : (
                    <p className="text-sm text-gray-500">No end date set</p>
                  )}
                  <input
                    type="datetime-local"
                    value={
                      editedVideo.endDate ||
                      (video.endDate ? new Date(video.endDate).toISOString().slice(0, -1) : "")
                    }
                    onChange={(e) =>
                      handleFieldChange(video.id, "endDate", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg mt-2"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={() => handleUpdateVideo(video.id)}
                  className={`px-4 py-2 text-sm rounded-lg ${
                    isEdited ? "bg-blue-500 text-white" : "bg-gray-300 text-gray-500"
                  }`}
                  disabled={!isEdited || loading}
                >
                  {loading && isEdited ? "Updating..." : "Update"}
                </button>

                <button
                  onClick={() => handleDeleteVideo(video.id)}
                  className={`px-4 py-2 text-sm rounded-lg ${
                    deletingVideoId === video.id
                      ? "bg-gray-400 text-white"
                      : "bg-red-500 text-white"
                  }`}
                  disabled={deletingVideoId === video.id}
                >
                  {deletingVideoId === video.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
