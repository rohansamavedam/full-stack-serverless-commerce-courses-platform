import { useState, useEffect } from "react";

export default function AddExclusiveVideo({ idToken }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newVideo, setNewVideo] = useState({
    title: "",
    description: "",
    cost: "",
    refundPolicy: "",
    privateVideoUrl: "",
    duration: "",
    thumbnails: [], // Store base64 strings of uploaded thumbnails
    expireInDays: "", // New field for expiration
  });
  const [loading, setLoading] = useState(false);
  const [uploadingThumbnails, setUploadingThumbnails] = useState(false);

  // Handle thumbnail uploads
  const handleThumbnailUpload = async (e) => {
    const files: File[] = Array.from(e.target.files);
    const validFormats = ["image/jpeg", "image/jpg"]; // Restrict formats to jpg and jpeg
    const thumbnailArray = [];

    setUploadingThumbnails(true);

    for (const file of files) {
      if (!validFormats.includes(file.type)) {
        alert(`Invalid format for file: ${file.name}. Only jpg and jpeg are allowed.`);
        setUploadingThumbnails(false);
        return;
      }
      const base64String = await convertToBase64(file);
      thumbnailArray.push(base64String);
    }

    if (newVideo.thumbnails.length + thumbnailArray.length > 3) {
      alert("You can upload up to 3 thumbnails only.");
      setUploadingThumbnails(false);
      return;
    }

    setNewVideo((prev) => ({
      ...prev,
      thumbnails: [...prev.thumbnails, ...thumbnailArray],
    }));
    setUploadingThumbnails(false);
  };

  // Convert file to base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result.split(",")[1]); // Remove "data:image/*;base64,"
        } else {
          reject(new Error("Failed to convert file to Base64 string"));
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Reorder thumbnails
  const moveThumbnail = (index, direction) => {
    setNewVideo((prev) => {
      const thumbnails = [...prev.thumbnails];
      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= thumbnails.length) {
        return prev; // Ignore if the target index is out of bounds
      }

      // Swap thumbnails
      const temp = thumbnails[targetIndex];
      thumbnails[targetIndex] = thumbnails[index];
      thumbnails[index] = temp;

      return { ...prev, thumbnails };
    });
  };

  // Add a new exclusive video
  const handleAddVideo = async () => {
    setLoading(true);
    try {
      const expireInDays = parseInt(newVideo.expireInDays, 10);

      let endDate = null;
      if (expireInDays && !isNaN(expireInDays)) {
        const now = new Date();
        now.setDate(now.getDate() + expireInDays);
        endDate = now.toISOString();
      }

      const payload = {
        title: newVideo.title,
        description: newVideo.description,
        cost: parseFloat(newVideo.cost),
        refundPolicy: newVideo.refundPolicy,
        privateVideoUrl: newVideo.privateVideoUrl,
        duration: newVideo.duration,
        thumbnails: newVideo.thumbnails, // Send only base64 strings
        endDate, // Include calculated endDate
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/video`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to add exclusive video: ${errorResponse.error}`);
      }

      alert("Exclusive video added successfully!");

      setIsModalOpen(false); // Close modal
      setNewVideo({
        title: "",
        description: "",
        cost: "",
        refundPolicy: "",
        privateVideoUrl: "",
        duration: "",
        thumbnails: [],
        expireInDays: "",
      }); // Reset form
    } catch (error) {
      console.error("Error adding exclusive video:", error);
      alert("Failed to add exclusive video. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isModalOpen]);

  return (
    <div>
      {/* Add Exclusive Video Button */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Add a New Exclusive Video
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md max-h-screen overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">Add New Exclusive Video</h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddVideo();
              }}
              className="space-y-4"
            >
              {/* Title */}
              <div>
                <label className="block text-sm font-bold mb-1">Title</label>
                <input
                  type="text"
                  value={newVideo.title}
                  onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter video title"
                  required
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-bold mb-1">Duration</label>
                <input
                  type="text"
                  value={newVideo.duration}
                  onChange={(e) => setNewVideo({ ...newVideo, duration: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter duration (e.g., 10:00)"
                  required
                />
              </div>

              {/* Cost */}
              <div>
                <label className="block text-sm font-bold mb-1">Cost</label>
                <input
                  type="number"
                  value={newVideo.cost}
                  onChange={(e) => setNewVideo({ ...newVideo, cost: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter cost"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold mb-1">Description</label>
                <textarea
                  value={newVideo.description}
                  onChange={(e) => setNewVideo({ ...newVideo, description: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter video description"
                  rows={3}
                ></textarea>
              </div>

              {/* Refund Policy */}
              <div>
                <label className="block text-sm font-bold mb-1">Refund Policy</label>
                <textarea
                  value={newVideo.refundPolicy}
                  onChange={(e) => setNewVideo({ ...newVideo, refundPolicy: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter refund policy"
                  rows={3}
                ></textarea>
              </div>

              {/* Private Video URL */}
              <div>
                <label className="block text-sm font-bold mb-1">Video URL</label>
                <input
                  type="text"
                  value={newVideo.privateVideoUrl}
                  onChange={(e) => setNewVideo({ ...newVideo, privateVideoUrl: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter video URL"
                  required
                />
              </div>

              {/* Expire in (days) */}
              <div>
                <label className="block text-sm font-bold mb-1">Expire in (days)</label>
                <input
                  type="number"
                  value={newVideo.expireInDays}
                  onChange={(e) => setNewVideo({ ...newVideo, expireInDays: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter number of days"
                />
              </div>

              {/* Thumbnail Upload */}
              <div>
                <label className="block text-sm font-bold mb-1">Upload Thumbnails (max 3)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg"
                  multiple
                  onChange={handleThumbnailUpload}
                  className="w-full border px-2 py-1 rounded"
                />
                {uploadingThumbnails && (
                  <div className="text-sm text-gray-500 mt-2">Uploading thumbnails...</div>
                )}
                <div className="mt-2 flex gap-2">
                  {newVideo.thumbnails.map((base64, index) => (
                    <div key={index} className="relative">
                      <img
                        src={`data:image/jpeg;base64,${base64}`}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-14 h-14 object-cover border rounded"
                      />
                      <div className="flex gap-1 mt-1 justify-center">
                        <button
                          type="button"
                          onClick={() => moveThumbnail(index, -1)}
                          className="text-xs bg-gray-300 px-2 py-1 rounded hover:bg-gray-400"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveThumbnail(index, 1)}
                          className="text-xs bg-gray-300 px-2 py-1 rounded hover:bg-gray-400"
                        >
                          ↓
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-300 text-black px-4 py-2 rounded"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded flex items-center justify-center"
                  disabled={loading}
                >
                  {loading ? "Loading..." : "Add Video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
