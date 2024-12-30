import { useState, useEffect } from "react";

export default function AddProduct({ idToken }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    inventory: "",
    description: "",
    returnPolicy: "",
    shippingInfo: "",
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

    if (newProduct.images.length + imageArray.length > 3) {
      alert("You can upload up to 3 images only.");
      return;
    }

    setNewProduct((prev) => ({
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
    setNewProduct((prev) => {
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

  // Add a new product
  const handleAddProduct = async () => {
    setLoading(true);
    try {
      const payload = {
        name: newProduct.name,
        price: parseFloat(newProduct.price),
        inventory: parseInt(newProduct.inventory, 10),
        description: newProduct.description,
        returnPolicy: newProduct.returnPolicy,
        shippingInfo: newProduct.shippingInfo,
        images: newProduct.images, // Send only base64 strings
      };

      console.log("Payload being sent to backend:", payload); // Debugging log

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/product`,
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
        throw new Error(`Failed to add product: ${errorResponse.error}`);
      }

      const data = await response.json();
      alert("Product added successfully!");
      console.log("Response from backend:", data); // Debugging log
      setIsModalOpen(false); // Close modal
      setNewProduct({
        name: "",
        price: "",
        inventory: "",
        description: "",
        returnPolicy: "",
        shippingInfo: "",
        images: [],
      }); // Reset form
    } catch (error) {
      console.error("Error adding product:", error);
      alert("Failed to add product. Please try again.");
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
      {/* Add Product Button */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Add a New Product
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md max-h-screen overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">Add New Product</h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddProduct();
              }}
              className="space-y-4"
            >
              {/* Name */}
              <div>
                <label className="block text-sm font-bold mb-1">Product Name</label>
                <input
                  type="text"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter product name"
                  required
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-bold mb-1">Price</label>
                <input
                  type="number"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter product price"
                  required
                />
              </div>

              {/* Inventory */}
              <div>
                <label className="block text-sm font-bold mb-1">Inventory</label>
                <input
                  type="number"
                  value={newProduct.inventory}
                  onChange={(e) => setNewProduct({ ...newProduct, inventory: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter inventory quantity"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold mb-1">Description</label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter product description"
                  rows={3}
                ></textarea>
              </div>

              {/* Return Policy */}
              <div>
                <label className="block text-sm font-bold mb-1">Return Policy</label>
                <textarea
                  value={newProduct.returnPolicy}
                  onChange={(e) => setNewProduct({ ...newProduct, returnPolicy: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter return policy"
                  rows={3}
                ></textarea>
              </div>

              {/* Shipping Info */}
              <div>
                <label className="block text-sm font-bold mb-1">Shipping Info</label>
                <textarea
                  value={newProduct.shippingInfo}
                  onChange={(e) => setNewProduct({ ...newProduct, shippingInfo: e.target.value })}
                  className="w-full border px-2 py-1 rounded"
                  placeholder="Enter shipping info"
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
                  {newProduct.images.map((base64, index) => (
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
                  className="bg-blue-500 text-white px-4 py-2 rounded flex items-center justify-center"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center">
                      <svg
                        className="animate-spin h-5 w-5 text-white mr-2"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        ></path>
                      </svg>
                      Loading...
                    </span>
                  ) : (
                    "Add Product"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
