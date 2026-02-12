import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function Product() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, text: "", image_url: "" });
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`/api/products/${id}`).then((res) => setProduct(res.data)).catch(() => {});
  }, [id]);

  if (!product) return <div className="max-w-7xl mx-auto px-4 py-6">Loading...</div>;

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existing = cart.find((c) => c.product_id === product.id);
    if (existing) existing.quantity += qty;
    else cart.push({ product_id: product.id, name: product.name, price_each: product.price, quantity: qty, image_url: product.image_url });
    localStorage.setItem("cart", JSON.stringify(cart));
    navigate("/cart");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <img src={product.image_url} alt={product.name} className="w-full h-80 object-cover rounded" />
          <div className="flex gap-2 mt-2">
            <img src={product.image_url} alt="thumb" className="w-16 h-16 object-cover rounded border" />
          </div>
        </div>
        <div>
          <h1 className="text-2xl font-semibold">{product.name}</h1>
          <p className="mt-2 text-lg text-get-600 font-semibold">${product.price}</p>
          <p className="mt-1 text-sm text-gray-600">Stock: {product.stock}</p>
          <p className="mt-1 text-sm text-gray-600">Category: {product.category}</p>
          <p className="mt-3 text-gray-700">{product.description}</p>
          <div className="mt-3 flex items-center gap-2">
            <label className="text-sm">Qty:</label>
            <input type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="border rounded px-2 py-1 w-20" />
          </div>
          <div className="mt-4 flex gap-3">
            <button onClick={addToCart} className="bg-get-600 text-white px-4 py-2 rounded">Add to Cart</button>
            <button onClick={() => { addToCart(); navigate("/checkout"); }} className="bg-gray-900 text-white px-4 py-2 rounded">Buy Now</button>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">Reviews</h2>
        <div className="space-y-2">
          {(product.reviews || []).map((r) => (
            <div key={r.id} className="border rounded p-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">{r.rating}★</span>
                <span className="text-sm">{r.text}</span>
              </div>
              {r.image_url && <img src={r.image_url} alt="review" className="mt-2 w-32 h-32 object-cover rounded" />}
            </div>
          ))}
        </div>
        <div className="mt-4 border rounded p-3">
          <h3 className="font-semibold mb-2">Add Review</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })} className="border rounded px-2 py-1">
              {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}★</option>)}
            </select>
            <input value={review.text} onChange={(e) => setReview({ ...review, text: e.target.value })} placeholder="Your review" className="border rounded px-2 py-1" />
            <input value={review.image_url} onChange={(e) => setReview({ ...review, image_url: e.target.value })} placeholder="Image URL (optional)" className="border rounded px-2 py-1" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Note: Posting reviews requires admin moderation in this MVP.</p>
        </div>
      </div>
    </div>
  );
}
