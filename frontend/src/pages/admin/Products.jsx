import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function useAdminClient() {
  const token = localStorage.getItem("admin_token");
  return axios.create({ baseURL: "/api/admin", headers: { Authorization: `Bearer ${token}` } });
}

export default function AdminProducts() {
  const client = useAdminClient();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ id: null, name: "", description: "", price: "", category: "", type: "Budget", stock: 0, image_url: "" });
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const res = await client.get("/products").catch(() => ({ data: [] }));
    setProducts(res.data || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startEdit = (p) => {
    setForm({ id: p.id, name: p.name, description: p.description || "", price: p.price, category: p.category || "", type: p.type || "Budget", stock: p.stock || 0, image_url: p.image_url || "" });
    setEditing(true);
  };

  const clearForm = () => {
    setForm({ id: null, name: "", description: "", price: "", category: "", type: "Budget", stock: 0, image_url: "" });
    setEditing(false);
  };

  const save = async () => {
    const payload = { name: form.name, description: form.description, price: Number(form.price), category: form.category, type: form.type, stock: Number(form.stock), image_url: form.image_url };
    if (editing && form.id) {
      const res = await client.put(`/products/${form.id}`, payload).catch((e) => e.response);
      if (res?.data?.error) {
        setMessage(res.data.error);
        setTimeout(() => setMessage(""), 2000);
        return;
      }
    } else {
      const res = await client.post("/products", payload).catch((e) => e.response);
      if (res?.data?.error) {
        setMessage(res.data.error);
        setTimeout(() => setMessage(""), 2000);
        return;
      }
    }
    clearForm();
    load();
  };

  const remove = async (id) => {
    await client.delete(`/products/${id}`).catch(() => {});
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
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
      {message && <div className="mt-2 text-red-600">{message}</div>}

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border rounded p-3">
          <h2 className="font-semibold mb-2">{editing ? "Edit Product" : "Add Product"}</h2>
          <div className="space-y-2">
            <input className="border rounded px-3 py-2 w-full" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <textarea className="border rounded px-3 py-2 w-full" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input className="border rounded px-3 py-2 w-full" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <input className="border rounded px-3 py-2 w-full" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <select className="border rounded px-3 py-2 w-full" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option>Budget</option>
              <option>Premium</option>
            </select>
            <input className="border rounded px-3 py-2 w-full" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            <input className="border rounded px-3 py-2 w-full" placeholder="Image URL" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            <div className="flex gap-2">
              <button onClick={save} className="bg-get-600 text-white px-4 py-2 rounded">{editing ? "Update" : "Create"}</button>
              {editing && <button onClick={clearForm} className="border px-4 py-2 rounded">Cancel</button>}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-semibold mb-2">Product List</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {products.map((p) => (
              <div key={p.id} className="bg-white border rounded p-3">
                <img src={p.image_url} alt={p.name} className="h-24 w-full object-cover rounded" />
                <div className="mt-2 font-medium">{p.name}</div>
                <div className="text-sm text-gray-600">${p.price} • {p.category} • {p.type}</div>
                <div className="text-xs text-gray-500">Stock: {p.stock}</div>
                <div className="mt-2 flex gap-2">
                  <button onClick={() => startEdit(p)} className="border px-3 py-1 rounded text-sm">Edit</button>
                  <button onClick={() => remove(p.id)} className="border px-3 py-1 rounded text-sm text-red-600">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
