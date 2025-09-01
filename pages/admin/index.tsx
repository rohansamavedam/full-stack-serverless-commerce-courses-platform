import { useAuth } from "react-oidc-context";
import { useEffect, useState } from "react";
import ProductsTab from "@/components/productstab";
import OrdersTab from "@/components/orderstab";
import ArchivedOrdersTab from "@/components/archivedorders";
import ExclusiveVideosTab from "@/components/exclusivevideostab";
import VideoOrdersTab from "@/components/videoorderstab";
import DonationsTab from "@/components/donationstab";
import CoachingTab from "@/components/coachingtab";
import CoachingOrdersTab from "@/components/coachingorderstab";
import ArchivedCoachingOrdersTab from "@/components/archivedcoachingorderstab";
import RSVPsTab from "@/components/rsvpstab";
import LoadingSpinner from "@/components/loadingspinner";

export default function AdminPage() {
  const auth = useAuth();
  const [activeTab, setActiveTab] = useState("orders");

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      auth.signinRedirect();
    }
  }, [auth.isLoading, auth.isAuthenticated]);

  // Loading spinner for when auth is loading
  if (auth.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return null; // Redirect will handle unauthenticated users
  }

  const clearOidcKeys = () => {
    const keysToClear = [];

    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith("oidc")) {
        keysToClear.push(key);
      }
    }

    keysToClear.forEach((key) => sessionStorage.removeItem(key));
  };

  const handleSignOut = async () => {
    clearOidcKeys();

    // Explicitly redirect to Cognito logout endpoint
    const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
    const logoutUri = process.env.NEXT_PUBLIC_COGNITO_LOGOUT_REDIRECT_URI;
    const cognitoDomain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN;

    window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`;
  };

  const idToken = auth.user?.id_token;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">Admin Dashboard</h1>
        <button
          onClick={handleSignOut}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Sign Out
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-4 border-b mb-4">
        <button
          className={`px-4 py-2 ${activeTab === "orders" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          Orders
        </button>
        <button
          className={`px-4 py-2 ${activeTab === "products" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("products")}
        >
          Products
        </button>
        <button
          className={`px-4 py-2 ${activeTab === "donations" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("donations")}
        >
          Donations
        </button>
        <button
          className={`px-4 py-2 ${activeTab === "coaching" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("coaching")}
        >
          Coaching
        </button>
        <button
          className={`px-4 py-2 ${activeTab === "coachingOrders" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("coachingOrders")}
        >
          Coaching Orders
        </button>
        <button
          className={`px-4 py-2 ${activeTab === "archived" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("archived")}
        >
          Archived Orders
        </button>
        <button
          className={`px-4 py-2 ${activeTab === "archivedCoaching" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("archivedCoaching")}
        >
          Archived Coaching Orders
        </button>
        {/* New RSVPs Tab */}
        <button
          className={`px-4 py-2 ${activeTab === "rsvps" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("rsvps")}
        >
          RSVPs
        </button>
        <button
          className={`px-4 py-2 text-red-600 ${activeTab === "exclusiveVideos" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("exclusiveVideos")}
        >
          Exclusive Videos
        </button>
        <button
          className={`px-4 py-2 text-red-600 ${activeTab === "videoOrders" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("videoOrders")}
        >
          Video Orders
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "orders" && <OrdersTab idToken={idToken} />}
      {activeTab === "products" && <ProductsTab idToken={idToken} />}
      {activeTab === "exclusiveVideos" && <ExclusiveVideosTab idToken={idToken} />}
      {activeTab === "videoOrders" && <VideoOrdersTab idToken={idToken} />}
      {activeTab === "donations" && <DonationsTab idToken={idToken} />}
      {activeTab === "coaching" && <CoachingTab idToken={idToken} />}
      {activeTab === "coachingOrders" && <CoachingOrdersTab idToken={idToken} />}
      {activeTab === "archived" && <ArchivedOrdersTab idToken={idToken} />}
      {activeTab === "archivedCoaching" && <ArchivedCoachingOrdersTab idToken={idToken} />}
      {activeTab === "rsvps" && <RSVPsTab idToken={idToken} />}
    </div>
  );
}
