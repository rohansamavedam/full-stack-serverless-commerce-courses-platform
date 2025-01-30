import { useState, useEffect } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import LoadingSpinner from "./loadingspinner";

export default function CoachingOrdersTab({ idToken }) {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [editedStatus, setEditedStatus] = useState({});
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");

  // Fetch all coaching orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/coachingorders`,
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
        throw new Error("Failed to fetch coaching orders");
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
      console.error("Error fetching coaching orders:", error);
      alert("Failed to fetch coaching orders. Please try again.");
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
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/coachingorder`,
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
        throw new Error("Failed to update coaching order status");
      }

      alert("Coaching order status updated successfully!");
      setEditedStatus((prev) => {
        const updated = { ...prev };
        delete updated[orderId];
        return updated;
      });

      await fetchOrders(); // Refresh orders
    } catch (error) {
      console.error("Error updating coaching order status:", error);
      alert("Failed to update coaching order. Please try again.");
    } finally {
      setUpdatingOrderId(null);
    }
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
      <h1 className="text-2xl font-bold mb-6">Coaching Orders</h1>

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
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <p className="text-lg text-gray-500">No coaching orders to display.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const currentStatus = editedStatus[order.id] || order.status;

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

                <div className="grid grid-cols-2 gap-4 items-start">
                  {/* Coaching Details */}
                  <div>
                    <h3 className="text-sm font-bold mb-2">Coaching Details</h3>
                    <p>
                      <strong>Title:</strong> {order.coaching.title}
                    </p>
                    <p>
                      <strong>Price:</strong> ${order.totalAmount.toFixed(2)}
                    </p>
                  </div>

                  {/* Order Details */}
                  <div>
                    <h3 className="text-sm font-bold mb-2">Order Details</h3>
                    <p>
                      <strong>Order ID:</strong> {order.id}
                    </p>
                    <p>
                      <strong>Created At:</strong> {new Date(order.createdAt).toLocaleString()}
                    </p>
                    <select
                      value={currentStatus}
                      onClick={(e) => e.stopPropagation()} // Prevent triggering expansion
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="mt-2 border rounded px-2 py-1"
                    >
                      <option value="paid">Paid</option>
                      <option value="inprogress">In Progress</option>
                      <option value="done">Done</option>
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
                        {updatingOrderId === order.id ? "Updating..." : "Update"}
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 border-t pt-4">
                    <h3 className="text-sm font-bold mb-2">Customer Details</h3>
                    <p><strong>Name:</strong> {order.customer.name}</p>
                    <p><strong>Email:</strong> {order.customer.email}</p>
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
