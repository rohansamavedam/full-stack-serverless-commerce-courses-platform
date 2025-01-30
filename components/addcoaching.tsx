import { useState, useEffect } from "react";

export default function AddCoaching({ idToken }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCoaching, setNewCoaching] = useState({
    title: "",
    price: "",
    description: "",
    refundPolicy: "",
    images: [], // Store base64 strings of uploaded images
  });
  const [loading, setLoading] = useState(false);

  // Handle image uploads
  const handleImageUpload = async (e) => {
    const files: File[] = Array.from(e.target.files);
    const validFormats = ["image/jpeg", "image/jpg"]; // Restrict formats to jpg and jpeg
    const imageArray = [];

    for (const file of files) {
      if (!validFormats.includes(file.type)) {
        alert(`Invalid format for file: ${file.name}. Only jpg and jpeg are allowed.`);
        return;
      }
      const base64String = await convertToBase64(file);
      imageArray.push(base64String);
    }

    if (newCoaching.images.length + imageArray.length > 3) {
      alert("You can upload up to 3 images only.");
      return;
    }

    setNewCoaching((prev) => ({
      ...prev,
      images: [...prev.images, ...imageArray],
    }));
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

  // Change image order
  const moveImage = (index, direction) => {
    setNewCoaching((prev) => {
      const images = [...prev.images];
      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= images.length) {
        return prev; // Ignore if the target index is out of bounds
      }

      // Swap images
      const temp = images[targetIndex];
      images[targetIndex] = images[index];
      images[index] = temp;

      return { ...prev, images };
    });
  };

  // Add a new coaching session
  const handleAddCoaching = async () => {
    setLoading(true);
    try {
      const payload = {
        title: newCoaching.title,
        price: parseFloat(newCoaching.price),
        description: newCoaching.description,
        refundPolicy: newCoaching.refundPolicy,
        images: newCoaching.images, // Send only base64 strings
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/coaching`,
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
        throw new Error(`Failed to add coaching: ${errorResponse.error}`);
      }

      alert("Coaching session added successfully!");

      setIsModalOpen(false); // Close modal
      setNewCoaching({
        title: "",
        price: "",
        description: "",
        refundPolicy: "",
        images: [],
      }); // Reset form
    } catch (error) {
      console.error("Error adding coaching session:", error);
      alert("Failed to add coaching session. Please try again.");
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
      {/* Add Coaching Button */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Add a New Coaching
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md max-h-screen overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">Add New Coaching</h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddCoaching();
              }}
              className="space-y-4"
            >
              {/* Title */}
              <div>
                <label className="block text-sm font-bold mb-1">Title</label>
                <input
                  type="text"
                  value={newCoaching.title}
                  onChange={(e) => setNewCoaching({ ...newCoaching, title: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter coaching title"
                  required
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-bold mb-1">Price</label>
                <input
                  type="number"
                  value={newCoaching.price}
                  onChange={(e) => setNewCoaching({ ...newCoaching, price: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter coaching price"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold mb-1">Description</label>
                <textarea
                  value={newCoaching.description}
                  onChange={(e) => setNewCoaching({ ...newCoaching, description: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter coaching description"
                  rows={3}
                ></textarea>
              </div>

              {/* Refund Policy */}
              <div>
                <label className="block text-sm font-bold mb-1">Refund Policy</label>
                <textarea
                  value={newCoaching.refundPolicy}
                  onChange={(e) => setNewCoaching({ ...newCoaching, refundPolicy: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter refund policy"
                  rows={3}
                ></textarea>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-bold mb-1">Upload Images (max 3)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg"
                  multiple
                  onChange={handleImageUpload}
                  className="w-full border px-2 py-1 rounded"
                />
                <div className="mt-2 flex gap-2">
                  {newCoaching.images.map((base64, index) => (
                    <div key={index} className="relative">
                      <img
                        src={`data:image/jpeg;base64,${base64}`}
                        alt={`Preview ${index + 1}`}
                        className="w-14 h-14 object-cover border rounded"
                      />
                      <div className="flex gap-1 mt-1 justify-center">
                        <button
                          type="button"
                          onClick={() => moveImage(index, -1)}
                          className="text-xs bg-gray-300 px-2 py-1 rounded hover:bg-gray-400"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(index, 1)}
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
                  className="bg-blue-500 text-white px-4 py-2 rounded"
                  disabled={loading}
                >
                  {loading ? "Adding..." : "Add Coaching"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
