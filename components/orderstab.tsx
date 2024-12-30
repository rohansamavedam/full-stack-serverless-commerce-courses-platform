import { useState, useEffect } from "react";

export default function OrdersTab({ idToken }) {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [editedStatus, setEditedStatus] = useState({});
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/orders`,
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
        throw new Error("Failed to fetch orders");
      }

      const data = await response.json();
      const fetchedOrders = JSON.parse(data.body).orders;

      // Sort orders by createdAt in descending order
      const sortedOrders = fetchedOrders.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setOrders(sortedOrders);
      setFilteredOrders(sortedOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      alert("Failed to fetch orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Handle order status filter
  const handleFilterChange = (status) => {
    setFilterStatus(status);
    if (status === "all") {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter((order) => order.status === status));
    }
  };

  const handleToggleExpand = (orderId) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  const handleStatusChange = (orderId, newStatus) => {
    setEditedStatus((prev) => ({ ...prev, [orderId]: newStatus }));
  };

  const handleUpdateOrder = async (orderId) => {
    const newStatus = editedStatus[orderId];
    if (!newStatus) return;

    setUpdatingOrderId(orderId);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/order`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${idToken}`,
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: orderId, status: newStatus }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update order status");
      }

      alert("Order status updated successfully!");
      setEditedStatus((prev) => {
        const updated = { ...prev };
        delete updated[orderId];
        return updated;
      });

      await fetchOrders(); // Refresh orders
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("Failed to update order. Please try again.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (loading) {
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
      <h1 className="text-2xl font-bold mb-6">Orders</h1>

      {/* Filter Dropdown */}
      <div className="mb-6">
        <label className="mr-4 font-semibold">Filter by Status:</label>
        <select
          value={filterStatus}
          onChange={(e) => handleFilterChange(e.target.value)}
          className="border rounded px-4 py-2"
        >
          <option value="all">All</option>
          <option value="paid">Paid</option>
          <option value="shipped">Shipped</option>
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <p className="text-lg text-gray-500">No orders to display.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const currentStatus = editedStatus[order.id] || order.status;

            return (
              <div
                key={order.id}
                className="bg-white border rounded-lg p-4 shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
                onClick={() => handleToggleExpand(order.id)} // Make the entire card clickable
              >
                <div className="grid grid-cols-3 gap-4 items-start">
                  {/* Items List */}
                  <div>
                    <h3 className="text-sm font-bold mb-2">Items</h3>
                    <ul className="list-none">
                      {order.items.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-center gap-3 mb-2"
                        >
                          <img
                            src={item.productImages?.[0] || "/placeholder.png"}
                            alt={item.productName}
                            className="w-12 h-12 object-cover rounded-lg border"
                          />
                          <div>
                            <p className="text-sm font-bold">
                              {item.productName}
                            </p>
                            <p className="text-sm text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Order Summary */}
                  <div>
                    <h3 className="text-sm font-bold mb-2">Order Summary</h3>
                    <p>Subtotal: ${order.subtotalAmount.toFixed(2)}</p>
                    <p>Total: ${order.totalAmount.toFixed(2)}</p>
                    <p>Currency: {order.currency.toUpperCase()}</p>
                  </div>

                  {/* Order Details */}
                  <div>
                    <h3 className="text-sm font-bold mb-2">Order Details</h3>
                    <p>
                      <strong>Order ID:</strong> {order.id}
                    </p>
                    <p>
                      <strong>Created At:</strong>{" "}
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                    <select
                      value={currentStatus}
                      onClick={(e) => e.stopPropagation()} // Prevent triggering expansion
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className="mt-2 border rounded px-2 py-1"
                    >
                      <option value="paid">Paid</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>
                    {currentStatus !== order.status && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent triggering expansion
                          handleUpdateOrder(order.id);
                        }}
                        disabled={updatingOrderId === order.id}
                        className="ml-2 mt-2 px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
                      >
                        {updatingOrderId === order.id
                          ? "Updating..."
                          : "Update"}
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 border-t pt-4">
                    <h3 className="text-sm font-bold mb-2">Customer Details</h3>
                    <p>Name: {order.customer.name}</p>
                    <p>Email: {order.customer.email}</p>
                    <p>
                      Address:{" "}
                      {`${order.customer.address.line1}, ${
                        order.customer.address.line2 || ""
                      }, ${order.customer.address.city}, ${
                        order.customer.address.state
                      }, ${order.customer.address.country} - ${
                        order.customer.address.postal_code
                      }`}
                    </p>

                    <h3 className="text-sm font-bold mt-4 mb-2">
                      Shipping Details
                    </h3>
                    <p>Name: {order.shipping.name}</p>
                    <p>
                      Address:{" "}
                      {`${order.shipping.address.line1}, ${
                        order.shipping.address.line2 || ""
                      }, ${order.shipping.address.city}, ${
                        order.shipping.address.state
                      }, ${order.shipping.address.country} - ${
                        order.shipping.address.postal_code
                      }`}
                    </p>
                    <p>
                      <strong>Session ID:</strong> {order.sessionId}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
