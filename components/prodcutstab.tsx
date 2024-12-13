import { useState } from 'react';

export default function ProductsTab() {
  const [isModalOpen, setIsModalOpen] = useState(false); // Controls modal visibility
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    inventory: '',
    description: '',
  });
  const [loading, setLoading] = useState(false); // Loading state for the "Add Product" button

  // Add a new product
  const handleAddProduct = async () => {
    setLoading(true); // Start loading
    try {
      const response = await fetch('https://j51ll9f4r4.execute-api.us-east-1.amazonaws.com/shivakailash-prod/product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct),
      });

      if (!response.ok) {
        throw new Error('Failed to add product');
      }

      const data = await response.json();
      alert('Product added successfully!');
      setIsModalOpen(false); // Close the modal
      setNewProduct({ name: '', price: '', inventory: '', description: '' }); // Reset form
    } catch (error) {
      console.error(error);
      alert('Failed to add product. Please try again.');
    } finally {
      setLoading(false); // End loading
    }
  };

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
          <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md">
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
                    'Add Product'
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
