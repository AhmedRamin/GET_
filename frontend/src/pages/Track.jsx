import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

export default function Track() {
  const [params] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const email = params.get("email");
    const orderId = params.get("orderId");
    if (email && orderId) {
      axios.get("/api/orders/track", { params: { email, orderId } })
        .then((res) => { setOrder(res.data); setError(""); })
        .catch(() => { setOrder(null); setError("Invalid email or order ID"); });
    }
  }, [params]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Order Tracking</h1>
      {error && <div className="text-red-600 mb-3">{error}</div>}
      {order ? (
        <div className="border rounded p-4">
          <div>Order ID: <span className="font-semibold">{order.id}</span></div>
          <div>Status: <span className="font-semibold">{order.status}</span></div>
          <div>Order Date: <span className="font-semibold">{new Date(order.created_at).toLocaleString()}</span></div>
          <div>Total: <span className="font-semibold">${order.total}</span></div>
        </div>
      ) : (
        <p>Enter your email and order ID from Home page to track.</p>
      )}
    </div>
  );
}
