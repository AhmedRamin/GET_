import { useSearchParams, Link } from "react-router-dom";

export default function ThankYou() {
  const [params] = useSearchParams();
  const orderId = params.get("orderId");
  const email = params.get("email");
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Thank You!</h1>
      <p className="mt-2 text-gray-700">Your order has been placed.</p>
      <div className="mt-4 border rounded p-4 inline-block text-left">
        <div>Order ID: <span className="font-semibold">{orderId}</span></div>
        <div>Email: <span className="font-semibold">{email}</span></div>
      </div>
      <div className="mt-4">
        <Link to={`/track?email=${encodeURIComponent(email || "")}&orderId=${encodeURIComponent(orderId || "")}`} className="text-get-600">Track Order</Link>
      </div>
    </div>
  );
}
