import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [email, setEmail] = useState("");
  const [orderId, setOrderId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    axios.get("/api/products?sort=popularity").then((res) => {
      setFeatured((res.data || []).slice(0, 8));
    }).catch(() => {});
  }, []);

  return (
    <div>
      <section className="bg-get-50">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-get-600">GET – Get Everything Tech</h1>
          <p className="mt-3 text-gray-700">Premium and budget tech products, delivered fast.</p>
          <div className="mt-6">
            <Link to="/marketplace" className="inline-block bg-get-600 text-white px-5 py-2 rounded hover:bg-get-500">Shop Now</Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 my-8">
        <h2 className="text-xl font-semibold mb-3">Track Your Order</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <input className="border rounded px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="border rounded px-3 py-2" placeholder="Order ID" value={orderId} onChange={(e) => setOrderId(e.target.value)} />
          <button
            className="bg-get-600 text-white rounded px-3 py-2"
            onClick={() => navigate(`/track?email=${encodeURIComponent(email)}&orderId=${encodeURIComponent(orderId)}`)}
          >
            Track
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 my-8">
        <h2 className="text-xl font-semibold mb-4">Popular Products</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featured.map((p) => (
            <div key={p.id} className="bg-white border rounded-lg overflow-hidden">
              <img src={p.image_url} alt={p.name} className="h-40 w-full object-cover" />
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{p.name}</h3>
                  <span className="text-get-600 font-semibold">${p.price}</span>
                </div>
                <div className="mt-1">
                  {p.type === "Premium" ? <span className="badge-premium">Premium</span> : <span className="badge-budget">Budget</span>}
                </div>
                <Link to={`/product/${p.id}`} className="mt-2 inline-block text-get-600 hover:underline">View Details</Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
