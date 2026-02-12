import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function useAdmin() {
  const token = localStorage.getItem("admin_token");
  const client = axios.create({
    baseURL: "/api/admin",
    headers: { Authorization: `Bearer ${token}` }
  });
  return client;
}

export default function AdminDashboard() {
  const client = useAdmin();
  const [summary, setSummary] = useState({ totalOrders: 0, totalSales: 0, pendingOrders: 0, todaysOrders: 0 });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    client.get("/summary").then((res) => setSummary(res.data)).catch(() => {});
    client.get("/products").then((res) => setProducts(res.data)).catch(() => {});
    client.get("/orders").then((res) => setOrders(res.data)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateOrderStatus = async (id, status) => {
    await client.put(`/orders/${id}/status`, { status }).catch(() => {});
    const res = await client.get("/orders").catch(() => ({ data: orders }));
    setOrders(res.data || orders);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <div className="text-sm flex flex-wrap gap-3">
          <Link className="text-get-600" to="/admin/dashboard">Dashboard</Link>
          <Link className="text-get-600" to="/admin/products">Products</Link>
          <Link className="text-get-600" to="/admin/coupons">Coupons</Link>
          <Link className="text-get-600" to="/admin/orders">Orders</Link>
          <Link className="text-get-600" to="/admin/users">Users</Link>
          <Link className="text-get-600" to="/admin/reviews">Reviews</Link>
          <Link className="text-get-600" to="/admin/setting4">Settings</Link>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white border rounded p-3">
          <div className="text-sm text-gray-600">Total Orders</div>
          <div className="text-xl font-semibold">{summary.totalOrders}</div>
        </div>
        <div className="bg-white border rounded p-3">
          <div className="text-sm text-gray-600">Total Sales</div>
          <div className="text-xl font-semibold">${summary.totalSales}</div>
        </div>
        <div className="bg-white border rounded p-3">
          <div className="text-sm text-gray-600">Pending Orders</div>
          <div className="text-xl font-semibold">{summary.pendingOrders}</div>
        </div>
        <div className="bg-white border rounded p-3">
          <div className="text-sm text-gray-600">Today’s Orders</div>
          <div className="text-xl font-semibold">{summary.todaysOrders}</div>
        </div>
      </div>

      <h2 className="text-xl font-semibold mt-6 mb-2">Products</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {products.map((p) => (
          <div key={p.id} className="bg-white border rounded p-3">
            <img src={p.image_url} alt={p.name} className="h-24 w-full object-cover rounded" />
            <div className="mt-2 font-medium">{p.name}</div>
            <div className="text-sm text-gray-600">${p.price} • {p.category} • {p.type}</div>
            <div className="text-xs text-gray-500">Stock: {p.stock}</div>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-semibold mt-6 mb-2">Orders</h2>
      <div className="space-y-2">
        {orders.map((o) => (
          <div key={o.id} className="bg-white border rounded p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Order {o.id}</div>
                <div className="text-sm text-gray-600">{o.customer_name} • {o.customer_email}</div>
              </div>
              <div className="font-semibold">${o.total}</div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <label className="text-sm">Status:</label>
              <select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)} className="border rounded px-2 py-1">
                {["Pending","Processing","Shipped","Delivered","Cancelled"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
