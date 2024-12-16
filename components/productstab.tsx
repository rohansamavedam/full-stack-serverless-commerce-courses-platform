import { useState, useEffect } from "react";
import AddProduct from "./addproduct";

export default function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [editedProducts, setEditedProducts] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true); // To track fetching state

  // Fetch all products
  const fetchProducts = async () => {
    try {
      setFetching(true);
      const response = await fetch(
        "https://j51ll9f4r4.execute-api.us-east-1.amazonaws.com/shivakailash-prod/products"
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
        "https://j51ll9f4r4.execute-api.us-east-1.amazonaws.com/shivakailash-prod/product",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, ...productUpdate }),
        }
      );

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`Failed to update product: ${errorResponse.error}`);
      }

      const updatedProduct = await response.json();
      alert("Product updated successfully!");
      console.log("Updated product:", updatedProduct);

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
    <div className="p-4">
      {/* Add Product */}
      <AddProduct />

      {/* Product List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {products.map((product) => {
          const editedProduct = editedProducts[product.id] || {};
          const isEdited = Object.keys(editedProduct).length > 0;

          return (
            <div
              key={product.id}
              className="border rounded-lg p-4 shadow hover:shadow-lg transition-shadow"
            >
              {/* Images */}
              <div className="flex flex-col items-center mb-4">
                <img
                  src={product.imageUrls[0]}
                  alt={product.name}
                  className="w-24 h-24 object-cover rounded-lg mb-2"
                />
                <div className="flex gap-2">
                  {product.imageUrls.slice(1).map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-8 h-8 object-cover rounded"
                    />
                  ))}
                </div>
              </div>

              {/* Editable Fields */}
              <div>
                {/* Name */}
                <label className="block text-sm font-bold mb-1">Name</label>
                <input
                  type="text"
                  value={editedProduct.name || product.name}
                  onChange={(e) =>
                    handleFieldChange(product.id, "name", e.target.value)
                  }
                  className="w-full border px-2 py-1 rounded mb-2"
                />

                {/* Price */}
                <label className="block text-sm font-bold mb-1">Price</label>
                <input
                  type="number"
                  value={editedProduct.price || product.price}
                  onChange={(e) =>
                    handleFieldChange(product.id, "price", parseFloat(e.target.value) || 0)
                  }
                  className="w-full border px-2 py-1 rounded mb-2"
                />

                {/* Inventory */}
                <label className="block text-sm font-bold mb-1">Inventory</label>
                <input
                  type="number"
                  value={editedProduct.inventory || product.inventory}
                  onChange={(e) =>
                    handleFieldChange(product.id, "inventory", parseInt(e.target.value, 10) || 0)
                  }
                  className="w-full border px-2 py-1 rounded mb-2"
                />

                {/* Description */}
                <label className="block text-sm font-bold mb-1">Description</label>
                <textarea
                  value={editedProduct.description || product.description}
                  onChange={(e) =>
                    handleFieldChange(product.id, "description", e.target.value)
                  }
                  className="w-full border px-2 py-1 rounded mb-2"
                  rows={2}
                ></textarea>

                {/* Return and Refund Policy */}
                <label className="block text-sm font-bold mb-1">Return & Refund Policy</label>
                <textarea
                  value={editedProduct.returnPolicy || product.returnPolicy}
                  onChange={(e) =>
                    handleFieldChange(product.id, "returnPolicy", e.target.value)
                  }
                  className="w-full border px-2 py-1 rounded mb-2"
                  rows={2}
                ></textarea>

                {/* Shipping Info */}
                <label className="block text-sm font-bold mb-1">Shipping Info</label>
                <textarea
                  value={editedProduct.shippingInfo || product.shippingInfo}
                  onChange={(e) =>
                    handleFieldChange(product.id, "shippingInfo", e.target.value)
                  }
                  className="w-full border px-2 py-1 rounded mb-2"
                  rows={2}
                ></textarea>
              </div>

              {/* Update Button */}
              <button
                onClick={() => handleUpdateProduct(product.id)}
                className={`mt-4 w-full ${
                  isEdited ? "bg-blue-500 hover:bg-blue-600" : "bg-gray-300"
                } text-white py-2 rounded`}
                disabled={!isEdited || loading}
              >
                {loading && isEdited ? "Updating..." : "Update Product"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
