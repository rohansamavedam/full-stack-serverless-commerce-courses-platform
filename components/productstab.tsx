import { useState, useEffect } from "react";
import AddProduct from "./addproduct";

export default function ProductsTab({ idToken }) {
  const [products, setProducts] = useState([]);
  const [editedProducts, setEditedProducts] = useState({});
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
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setFetching(false);
    }
  };

  // Handle product field change
  const handleFieldChange = (id, field, value) => {
    setEditedProducts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  // Update product
  const handleUpdateProduct = async (id) => {
    setLoading(true);
    const productUpdate = editedProducts[id];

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
          body: JSON.stringify({ id, ...productUpdate }),
        }
      );
      
      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to update product: ${errorResponse.error}`);
      }

      alert("Product updated successfully!");
      setEditedProducts((prev) => {
        const newEditedProducts = { ...prev };
        delete newEditedProducts[id];
        return newEditedProducts;
      });
      await fetchProducts();
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setDeletingProductId(id);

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
          body: JSON.stringify({ id }),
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

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <svg
          className="animate-spin h-10 w-10 text-blue-500"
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
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Add Product */}
      <div className="mb-8 flex justify-end">
        <AddProduct idToken={idToken} />
      </div>

      {/* Product List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const editedProduct = editedProducts[product.id] || {};
          const isEdited = Object.keys(editedProduct).length > 0;

          return (
            <div
              key={product.id}
              className="bg-white border rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow relative"
            >
              {/* Images */}
              <div className="flex flex-col items-center mb-4">
                <img
                  src={product.imageUrls[0]}
                  alt={product.name}
                  className="w-36 h-36 object-cover rounded-lg mb-2"
                />
                <div className="flex gap-2">
                  {product.imageUrls.slice(1).map((url, index) => (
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
                  <label className="block text-sm font-bold text-gray-600">Name</label>
                  <input
                    type="text"
                    value={editedProduct.name || product.name}
                    onChange={(e) =>
                      handleFieldChange(product.id, "name", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">Price</label>
                  <input
                    type="number"
                    value={editedProduct.price || product.price}
                    onChange={(e) =>
                      handleFieldChange(product.id, "price", parseFloat(e.target.value) || 0)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">Inventory</label>
                  <input
                    type="number"
                    value={editedProduct.inventory ?? product.inventory}
                    onChange={(e) =>
                      handleFieldChange(product.id, "inventory", parseInt(e.target.value, 10) || 0)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">Description</label>
                  <textarea
                    value={editedProduct.description || product.description}
                    onChange={(e) =>
                      handleFieldChange(product.id, "description", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                    rows={3}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">
                    Return & Refund Policy
                  </label>
                  <textarea
                    value={editedProduct.returnPolicy || product.returnPolicy}
                    onChange={(e) =>
                      handleFieldChange(product.id, "returnPolicy", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                    rows={2}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-600">
                    Shipping Info
                  </label>
                  <textarea
                    value={editedProduct.shippingInfo || product.shippingInfo}
                    onChange={(e) =>
                      handleFieldChange(product.id, "shippingInfo", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                    rows={2}
                  ></textarea>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={() => handleUpdateProduct(product.id)}
                  className={`px-4 py-2 text-sm rounded-lg ${
                    isEdited ? "bg-blue-500 text-white" : "bg-gray-300 text-gray-500"
                  }`}
                  disabled={!isEdited || loading}
                >
                  {loading && isEdited ? "Updating..." : "Update"}
                </button>

                <button
                  onClick={() => handleDeleteProduct(product.id)}
                  className={`px-4 py-2 text-sm rounded-lg ${
                    deletingProductId === product.id
                      ? "bg-gray-400 text-white"
                      : "bg-red-500 text-white"
                  }`}
                  disabled={deletingProductId === product.id}
                >
                  {deletingProductId === product.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
