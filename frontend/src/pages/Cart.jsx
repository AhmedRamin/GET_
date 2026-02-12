import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Cart() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem("cart") || "[]"));
  }, []);

  const updateQty = (idx, qty) => {
    const next = [...cart];
    next[idx].quantity = qty;
    setCart(next);
    localStorage.setItem("cart", JSON.stringify(next));
  };

  const removeItem = (idx) => {
    const next = cart.filter((_, i) => i !== idx);
    setCart(next);
    localStorage.setItem("cart", JSON.stringify(next));
  };

  const total = cart.reduce((sum, it) => sum + it.price_each * it.quantity, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Cart</h1>
      {cart.length === 0 ? (
        <p>Your cart is empty. <Link to="/marketplace" className="text-get-600">Shop now</Link></p>
      ) : (
        <>
          <div className="space-y-2">
            {cart.map((it, idx) => (
              <div key={idx} className="border rounded p-3 flex items-center gap-3">
                <img src={it.image_url} alt={it.name} className="w-16 h-16 object-cover rounded" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{it.name}</div>
                    <div className="text-get-600 font-semibold">${it.price_each}</div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <label className="text-sm">Qty:</label>
                    <input type="number" min="1" value={it.quantity} onChange={(e) => updateQty(idx, Number(e.target.value))} className="border rounded px-2 py-1 w-20" />
                    <button onClick={() => removeItem(idx)} className="text-red-600 text-sm">Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="text-lg font-semibold">Total: ${total.toFixed(2)}</div>
            <button onClick={() => navigate("/checkout")} className="bg-get-600 text-white px-4 py-2 rounded">Checkout</button>
          </div>
        </>
      )}
    </div>
  );
}
