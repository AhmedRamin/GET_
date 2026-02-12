import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "", address: "", notes: "" });
  const [payment, setPayment] = useState("COD");
  const [couponCode, setCouponCode] = useState("");
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem("cart") || "[]"));
  }, []);

  const total = cart.reduce((sum, it) => sum + it.price_each * it.quantity, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      const payload = {
        items: cart.map((c) => ({ product_id: c.product_id, quantity: c.quantity, price_each: c.price_each })),
        customer,
        paymentMethod: payment,
        notes: customer.notes,
        couponCode
      };
      const { data } = await axios.post("/api/orders/checkout", payload);
      localStorage.removeItem("cart");
      navigate(`/thank-you?orderId=${encodeURIComponent(data.order_id)}&email=${encodeURIComponent(data.email)}`);
    } catch {
      // handle error in UI
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Checkout</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <input className="border rounded px-3 py-2 w-full" placeholder="Name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
          <input className="border rounded px-3 py-2 w-full" placeholder="Phone" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
          <input className="border rounded px-3 py-2 w-full" placeholder="Email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
          <textarea className="border rounded px-3 py-2 w-full" placeholder="Address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
          <textarea className="border rounded px-3 py-2 w-full" placeholder="Notes" value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} />
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input type="radio" checked={payment === "COD"} onChange={() => setPayment("COD")} />
              Cash on Delivery
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={payment === "Online"} onChange={() => setPayment("Online")} />
              Online Payment
            </label>
          </div>
        </div>
        <div>
          <h2 className="font-semibold mb-2">Cart</h2>
          <div className="mb-3">
            <input className="border rounded px-3 py-2 w-full" placeholder="Coupon code (optional)" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
          </div>
          <div className="space-y-2">
            {cart.map((it, idx) => (
              <div key={idx} className="border rounded p-3 flex items-center justify-between">
                <div className="text-sm">{it.name} × {it.quantity}</div>
                <div className="font-semibold">${(it.price_each * it.quantity).toFixed(2)}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-lg font-semibold">Total: ${total.toFixed(2)}</div>
          <button onClick={placeOrder} disabled={placing} className="mt-4 bg-get-600 text-white px-4 py-2 rounded w-full">
            {placing ? "Placing..." : "Confirm & Place Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
