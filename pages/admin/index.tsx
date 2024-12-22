import { useState } from 'react';
// import OrdersTab from './OrdersTab';
// import ProductsTab from './ProductsTab';
// import ArchivedOrdersTab from './ArchivedOrdersTab';
import ProductsTab from '@/components/productstab';
import OrdersTab from '@/components/orderstab';
import ArchivedOrdersTab from '@/components/archivedorders';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('orders');

  return (
    <div className="p-6">
      {/* Navigation Tabs */}
      <div className="flex space-x-4 border-b mb-4">
        <button
          className={`px-4 py-2 ${activeTab === 'orders' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders
        </button>
        <button
          className={`px-4 py-2 ${activeTab === 'products' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Products
        </button>
        <button
          className={`px-4 py-2 ${activeTab === 'archived' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('archived')}
        >
          Archived Orders
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'orders' && <OrdersTab />}
      {activeTab === 'products' && <ProductsTab />}
      {activeTab === 'archived' && <ArchivedOrdersTab />}
    </div>
  );
}
