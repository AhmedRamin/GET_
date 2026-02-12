import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function useAdminClient() {
  const token = localStorage.getItem("admin_token");
  return axios.create({ baseURL: "/api/admin", headers: { Authorization: `Bearer ${token}` } });
}

export default function AdminUsers() {
  const client = useAdminClient();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");

  const load = async () => {
    const res = await client.get("/users").catch(() => ({ data: [] }));
    setUsers(res.data || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = users.filter((u) => {
    const v = q.toLowerCase();
    return !q || u.email.toLowerCase().includes(v) || (u.name || "").toLowerCase().includes(v);
  });

  const setRole = async (id, role) => {
    await client.put(`/users/${id}/role`, { role }).catch(() => {});
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Users</h1>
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
        <input className="border rounded px-3 py-2 w-full" placeholder="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={load} className="bg-get-600 text-white px-4 py-2 rounded">Refresh</button>
      </div>
      <div className="mt-4 space-y-2">
        {filtered.map((u) => (
          <div key={u.id} className="bg-white border rounded p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{u.name || "Unnamed"}</div>
              <div className="text-sm text-gray-600">{u.email}</div>
              <div className="text-xs text-gray-500">Joined {new Date(u.created_at).toLocaleString()}</div>
            </div>
            <div className="flex items-center gap-2">
              <select value={u.role} onChange={(e) => setRole(u.id, e.target.value)} className="border rounded px-2 py-1">
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
