import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function useAdminClient() {
  const token = localStorage.getItem("admin_token");
  return axios.create({ baseURL: "/api/admin", headers: { Authorization: `Bearer ${token}` } });
}

export default function AdminOrders() {
  const client = useAdminClient();
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");

  const load = async () => {
    const res = await client.get("/orders").catch(() => ({ data: [] }));
    setOrders(res.data || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = orders.filter((o) => {
    const matchQ = q ? (o.id?.toLowerCase().includes(q.toLowerCase()) || (o.customer_email || "").toLowerCase().includes(q.toLowerCase())) : true;
    const matchStatus = status ? o.status === status : true;
    return matchQ && matchStatus;
  });

  const updateStatus = async (id, s) => {
    await client.put(`/orders/${id}/status`, { status: s }).catch(() => {});
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Orders</h1>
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
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input className="border rounded px-3 py-2 w-full" placeholder="Search by Order ID or Email" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="border rounded px-3 py-2 w-full" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {["Pending","Processing","Shipped","Delivered","Cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={load} className="bg-get-600 text-white px-4 py-2 rounded">Refresh</button>
      </div>
      <div className="mt-4 space-y-2">
        {filtered.map((o) => (
          <div key={o.id} className="bg-white border rounded p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Order {o.id}</div>
                <div className="text-sm text-gray-600">{o.customer_name} • {o.customer_email}</div>
              </div>
              <div className="font-semibold">${o.total}</div>
            </div>
            <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-2">
              <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="border rounded px-2 py-1">
                {["Pending","Processing","Shipped","Delivered","Cancelled"].map((s) => <option key={s}>{s}</option>)}
              </select>
              <div className="text-sm text-gray-600">Payment: {o.payment_method}</div>
              <div className="text-sm text-gray-600">Date: {new Date(o.created_at).toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
