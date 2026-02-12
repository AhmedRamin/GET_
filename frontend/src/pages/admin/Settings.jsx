import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function useAdminClient() {
  const token = localStorage.getItem("admin_token");
  return axios.create({ baseURL: "/api/admin", headers: { Authorization: `Bearer ${token}` } });
}

export default function AdminSettings() {
  const client = useAdminClient();
  const [settings, setSettings] = useState({ shop_name: "", contact_email: "" });
  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    client.get("/settings").then((res) => setSettings(res.data)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveSettings = async () => {
    await client.put("/settings", settings).catch(() => {});
    setMessage("Settings saved");
    setTimeout(() => setMessage(""), 1500);
  };

  const changePassword = async () => {
    const res = await client.put("/password", pwd).catch(() => ({ data: { error: true } }));
    setMessage(res.data?.ok ? "Password changed" : "Password change failed");
    setTimeout(() => setMessage(""), 1500);
    setPwd({ currentPassword: "", newPassword: "" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Settings</h1>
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
      {message && <div className="mt-2 text-emerald-700">{message}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div className="bg-white border rounded p-3">
          <h2 className="font-semibold mb-2">Shop Settings</h2>
          <div className="space-y-2">
            <input className="border rounded px-3 py-2 w-full" placeholder="Shop Name" value={settings.shop_name || ""} onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })} />
            <input className="border rounded px-3 py-2 w-full" placeholder="Contact Email" value={settings.contact_email || ""} onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })} />
            <button onClick={saveSettings} className="bg-get-600 text-white px-4 py-2 rounded">Save</button>
          </div>
        </div>
        <div className="bg-white border rounded p-3">
          <h2 className="font-semibold mb-2">Change Admin Password</h2>
          <div className="space-y-2">
            <input type="password" className="border rounded px-3 py-2 w-full" placeholder="Current Password" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} />
            <input type="password" className="border rounded px-3 py-2 w-full" placeholder="New Password" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} />
            <button onClick={changePassword} className="bg-gray-900 text-white px-4 py-2 rounded">Update Password</button>
          </div>
        </div>
      </div>
    </div>
  );
}
