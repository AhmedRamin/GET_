import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function useAdminClient() {
  const token = localStorage.getItem("admin_token");
  return axios.create({ baseURL: "/api/admin", headers: { Authorization: `Bearer ${token}` } });
}

export default function AdminReviews() {
  const client = useAdminClient();
  const [reviews, setReviews] = useState([]);
  const [q, setQ] = useState("");

  const load = async () => {
    const res = await client.get("/reviews").catch(() => ({ data: [] }));
    setReviews(res.data || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = reviews.filter((r) => {
    const v = q.toLowerCase();
    return !q || (r.text || "").toLowerCase().includes(v) || (r.product_id || "").toLowerCase().includes(v);
  });

  const remove = async (id) => {
    await client.delete(`/reviews/${id}`).catch(() => {});
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Reviews</h1>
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
        <input className="border rounded px-3 py-2 w-full" placeholder="Search reviews" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={load} className="bg-get-600 text-white px-4 py-2 rounded">Refresh</button>
      </div>
      <div className="mt-4 space-y-2">
        {filtered.map((r) => (
          <div key={r.id} className="bg-white border rounded p-3">
            <div className="text-sm text-gray-600">Product: {r.product_id}</div>
            <div className="flex items-center gap-2">
              <div className="text-sm">{r.rating}★</div>
              <div className="text-sm">{r.text}</div>
            </div>
            {r.image_url && <img src={r.image_url} alt="review" className="mt-2 w-24 h-24 object-cover rounded" />}
            <div className="mt-2 flex gap-2">
              <button onClick={() => remove(r.id)} className="border px-3 py-1 rounded text-sm text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
