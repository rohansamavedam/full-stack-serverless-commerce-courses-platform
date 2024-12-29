import { useAuth } from "react-oidc-context";
import { useEffect, useState } from "react";
import ProductsTab from "@/components/productstab";
import OrdersTab from "@/components/orderstab";
import ArchivedOrdersTab from "@/components/archivedorders";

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

    // console.log(auth.user?.access_token)

    window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`;
  };

  const idToken = auth.user?.id_token;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">Admin dashboard</h1>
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
          className={`px-4 py-2 ${
            activeTab === "orders" ? "border-b-2 border-blue-500" : ""
          }`}
          onClick={() => setActiveTab("orders")}
        >
          Orders
        </button>
        <button
          className={`px-4 py-2 ${
            activeTab === "products" ? "border-b-2 border-blue-500" : ""
          }`}
          onClick={() => setActiveTab("products")}
        >
          Products
        </button>
        <button
          className={`px-4 py-2 ${
            activeTab === "archived" ? "border-b-2 border-blue-500" : ""
          }`}
          onClick={() => setActiveTab("archived")}
        >
          Archived Orders
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "orders" && <OrdersTab idToken={idToken} />}
      {activeTab === "products" && <ProductsTab idToken={idToken} />}
      {activeTab === "archived" && <ArchivedOrdersTab idToken={idToken} />}
    </div>
  );
}
