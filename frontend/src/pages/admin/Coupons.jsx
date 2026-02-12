import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function useAdminClient() {
  const token = localStorage.getItem("admin_token");
  return axios.create({ baseURL: "/api/admin", headers: { Authorization: `Bearer ${token}` } });
}

export default function AdminCoupons() {
  const client = useAdminClient();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({ code: "", type: "percent", value: "", min_order: "", expiry: "" });

  const load = async () => {
    const res = await client.get("/coupons").catch(() => ({ data: [] }));
    setCoupons(res.data || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async () => {
    const payload = { code: form.code, type: form.type, value: Number(form.value), min_order: Number(form.min_order || 0), expiry: form.expiry || null };
    await client.post("/coupons", payload).catch(() => {});
    setForm({ code: "", type: "percent", value: "", min_order: "", expiry: "" });
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Coupons</h1>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div className="bg-white border rounded p-3">
          <h2 className="font-semibold mb-2">Create Coupon</h2>
          <div className="space-y-2">
            <input className="border rounded px-3 py-2 w-full" placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            <select className="border rounded px-3 py-2 w-full" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="percent">Percentage</option>
              <option value="fixed">Fixed Amount</option>
            </select>
            <input className="border rounded px-3 py-2 w-full" placeholder="Value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            <input className="border rounded px-3 py-2 w-full" placeholder="Min Order" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} />
            <input type="datetime-local" className="border rounded px-3 py-2 w-full" placeholder="Expiry" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
            <button onClick={create} className="bg-get-600 text-white px-4 py-2 rounded">Create</button>
          </div>
        </div>

        <div>
          <h2 className="font-semibold mb-2">Existing Coupons</h2>
          <div className="space-y-2">
            {coupons.map((c) => (
              <div key={c.id} className="bg-white border rounded p-3">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{c.code}</div>
                  <div className="text-sm">${Number(c.value)} {c.type === "percent" ? "%" : ""}</div>
                </div>
                <div className="text-xs text-gray-600">Min: ${Number(c.min_order || 0)} • Expiry: {c.expiry ? new Date(c.expiry).toLocaleString() : "None"}</div>
                <div className="text-xs text-gray-500">Usage: {c.usage_count || 0} • Revenue impact: ${Number(c.revenue_impact || 0)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
