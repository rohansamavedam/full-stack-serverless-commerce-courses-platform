import { useState, useEffect } from "react";
import AddProduct from "./addproduct";
import LoadingSpinner from "./loadingspinner";

export default function ProductsTab({ idToken }) {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editedProduct, setEditedProduct] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deletingProductId, setDeletingProductId] = useState(null);

  // Fetch all products
  const fetchProducts = async () => {
    try {
      setFetching(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/products`,
        {
          method: "GET",
          headers: {
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await response.json();
      const fetchedProducts = JSON.parse(data.body).products;

      setProducts(fetchedProducts);
      if (fetchedProducts.length > 0) {
        setSelectedProduct(fetchedProducts[0]);
        setEditedProduct(fetchedProducts[0]); // Set the first product as the default
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setFetching(false);
    }
  };

  // Handle product field change
  const handleFieldChange = (field, value) => {
    setEditedProduct((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Update product
  const handleUpdateProduct = async () => {
    if (!selectedProduct) return;

    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/product`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: selectedProduct.id, ...editedProduct }),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to update product: ${errorResponse.error}`);
      }

      alert("Product updated successfully!");
      setEditedProduct({});
      await fetchProducts();
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async () => {
    if (
      !selectedProduct ||
      !window.confirm("Are you sure you want to delete this product?")
    ) {
      return;
    }

    setDeletingProductId(selectedProduct.id);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/product`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: selectedProduct.id }),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to delete product: ${errorResponse.error}`);
      }

      alert("Product deleted successfully!");
      await fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product. Please try again.");
    } finally {
      setDeletingProductId(null);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Helper to safely get field values
  const getFieldValue = (field) =>
    editedProduct[field] ?? selectedProduct?.[field] ?? "";

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 p-6 gap-6">
      {/* Add Product Button */}
      <div className="flex justify-end">
        <AddProduct idToken={idToken} />
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Sidebar - Product List */}
        <div className="w-full md:w-1/3 bg-white rounded-lg shadow-lg p-4">
          <h2 className="text-xl font-bold mb-4">Products</h2>

          <ul className="divide-y divide-gray-200">
            {products.map((product) => (
              <li
                key={product.id}
                onClick={() => {
                  setSelectedProduct(product);
                  setEditedProduct(product);
                }}
                className={`p-4 cursor-pointer hover:bg-gray-100 ${
                  selectedProduct?.id === product.id ? "bg-gray-200" : ""
                }`}
              >
                <h3 className="text-sm font-bold">{product.name}</h3>
                <p className="text-sm text-gray-600">${product.price.toFixed(2)}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Sidebar - Product Details */}
        <div className="w-full md:w-2/3 bg-white rounded-lg shadow-lg p-6">
          {selectedProduct ? (
            <>
              <h2 className="text-xl font-bold mb-4">Product Details</h2>

              {/* Product Images */}
              <div className="mb-6">
                <div className="flex gap-4">
                  {selectedProduct.imageUrls.map((url, index) => (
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
                  <label className="block text-sm font-bold">Name</label>
                  <input
                    type="text"
                    value={getFieldValue("name")}
                    onChange={(e) => handleFieldChange("name", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold">Price</label>
                  <input
                    type="number"
                    value={getFieldValue("price")}
                    onChange={(e) =>
                      handleFieldChange("price", parseFloat(e.target.value))
                    }
                    className="w-full border px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold">Inventory</label>
                  <input
                    type="number"
                    value={getFieldValue("inventory")}
                    onChange={(e) =>
                      handleFieldChange("inventory", parseInt(e.target.value, 10))
                    }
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
                  <label className="block text-sm font-bold">Return & Refund Policy</label>
                  <textarea
                    value={getFieldValue("returnPolicy")}
                    onChange={(e) => handleFieldChange("returnPolicy", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg"
                    rows={2}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold">Shipping Info</label>
                  <textarea
                    value={getFieldValue("shippingInfo")}
                    onChange={(e) => handleFieldChange("shippingInfo", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg"
                    rows={2}
                  ></textarea>
                </div>

                {/* New Fields: salePrice, saleEndDate, embedVideos[] */}
                <div>
                  <label className="block text-sm font-bold">Sale Price</label>
                  <input
                    type="number"
                    value={getFieldValue("salePrice")}
                    onChange={(e) =>
                      handleFieldChange("salePrice", parseFloat(e.target.value))
                    }
                    className="w-full border px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold">Sale End Date</label>
                  <input
                    type="date"
                    value={getFieldValue("saleEndDate")}
                    onChange={(e) => handleFieldChange("saleEndDate", e.target.value)}
                    className="w-full border px-3 py-2 rounded-lg"
                  />
                </div>

                {[0, 1, 2].map((index) => (
                  <div key={index}>
                    <label className="block text-sm font-bold">
                      Embed Video {index + 1}
                    </label>
                    <input
                      type="text"
                      value={
                        (getFieldValue("embedVideos") &&
                          getFieldValue("embedVideos")[index]) ||
                        ""
                      }
                      onChange={(e) => {
                        const currentEmbedVideos = [
                          ...(getFieldValue("embedVideos") || []),
                        ];
                        currentEmbedVideos[index] = e.target.value;
                        // Cap array at 3
                        handleFieldChange(
                          "embedVideos",
                          currentEmbedVideos.slice(0, 3)
                        );
                      }}
                      className="w-full border px-3 py-2 rounded-lg"
                    />
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={handleUpdateProduct}
                  className={`px-4 py-2 rounded-lg ${
                    Object.keys(editedProduct).length > 0
                      ? "bg-blue-500 text-white"
                      : "bg-gray-300 text-gray-500"
                  }`}
                  disabled={loading || Object.keys(editedProduct).length === 0}
                >
                  {loading ? "Updating..." : "Update"}
                </button>

                <button
                  onClick={handleDeleteProduct}
                  className={`px-4 py-2 rounded-lg ${
                    deletingProductId === selectedProduct.id
                      ? "bg-gray-400 text-white"
                      : "bg-red-500 text-white"
                  }`}
                  disabled={deletingProductId === selectedProduct.id}
                >
                  {deletingProductId === selectedProduct.id
                    ? "Deleting..."
                    : "Delete"}
                </button>
              </div>
            </>
          ) : (
            <p className="text-lg text-gray-500">Select a product to view details.</p>
          )}
        </div>
      </div>
    </div>
  );
}
