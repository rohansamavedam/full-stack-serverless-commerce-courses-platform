import { useState, useEffect } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import LoadingSpinner from "./loadingspinner";

export default function VideoOrdersTab({ idToken }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  // Fetch all video orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/videoorders`,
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
        throw new Error("Failed to fetch video orders");
      }

      const data = await response.json();
      const fetchedOrders = JSON.parse(data.body).orders;

      // Sort orders by createdAt in descending order
      const sortedOrders = fetchedOrders.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setOrders(sortedOrders);
    } catch (error) {
      console.error("Error fetching video orders:", error);
      alert("Failed to fetch video orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleToggleExpand = (orderId) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Video Orders</h1>

      {orders.length === 0 ? (
        <p className="text-lg text-gray-500">No video orders to display.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white border rounded-lg p-4 shadow-lg hover:shadow-xl transition-shadow relative"
              >
                {/* Expand/Collapse Button */}
                <button
                  className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 focus:outline-none"
                  onClick={() => handleToggleExpand(order.id)}
                >
                  {isExpanded ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </button>

                <div className="grid grid-cols-3 gap-4 items-start">
                  {/* Video Details */}
                  <div>
                    <h3 className="text-sm font-bold mb-2">Video Details</h3>
                    <div className="flex items-center gap-3">
                      <img
                        src={order.video.thumbnail || "/placeholder.png"}
                        alt={order.video.title}
                        className="w-12 h-12 object-cover rounded-lg border"
                      />
                      <div>
                        <p className="text-sm font-bold">{order.video.title}</p>
                      </div>
                    </div>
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
                      Payment Details
                    </h3>
                    <p>
                      <strong>Session ID:</strong> {order.sessionId}
                    </p>
                    <p>
                      <strong>Status:</strong> {order.status}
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
