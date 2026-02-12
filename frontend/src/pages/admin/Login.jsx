import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const login = async () => {
    try {
      const { data } = await axios.post("/api/admin/login", { email, password });
      localStorage.setItem("admin_token", data.token);
      navigate("/admin/dashboard");
    } catch {
      setError("Invalid credentials");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Admin Login</h1>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <input className="border rounded px-3 py-2 w-full mb-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" className="border rounded px-3 py-2 w-full mb-2" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={login} className="bg-get-600 text-white px-4 py-2 rounded w-full">Login</button>
    </div>
  );
}
