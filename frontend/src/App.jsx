import { Routes, Route, Link, useNavigate, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Marketplace from "./pages/Marketplace.jsx";
import Product from "./pages/Product.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Track from "./pages/Track.jsx";
import ThankYou from "./pages/ThankYou.jsx";
import AdminLogin from "./pages/admin/Login.jsx";
import AdminDashboard from "./pages/admin/Dashboard.jsx";
import AdminProducts from "./pages/admin/Products.jsx";
import AdminCoupons from "./pages/admin/Coupons.jsx";
import AdminSettings from "./pages/admin/Settings.jsx";
import AdminOrders from "./pages/admin/Orders.jsx";
import AdminUsers from "./pages/admin/Users.jsx";
import AdminReviews from "./pages/admin/Reviews.jsx";

function Navbar() {
  const navigate = useNavigate();
  return (
    <nav className="bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <button onClick={() => navigate("/")} className="flex items-center gap-2">
          <img src="/logo.png" alt="GET logo" className="h-10 w-auto object-contain" />
          <span className="text-get-600 font-bold text-xl">GET</span>
        </button>
        <div className="flex items-center gap-4">
          <Link to="/" className="hover:text-get-600">Home</Link>
          <Link to="/marketplace" className="hover:text-get-600">Marketplace</Link>
          <Link to="/track" className="hover:text-get-600">Track Order</Link>
          <Link to="/cart" className="hover:text-get-600">Cart</Link>
        </div>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="bg-white border-t mt-16">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-semibold mb-2">About</h3>
          <p className="text-sm text-gray-600">GET – Get Everything Tech. Premium and budget tech at your fingertips.</p>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Quick Links</h3>
          <div className="flex flex-col text-sm text-gray-600 gap-1">
            <Link to="/marketplace">Marketplace</Link>
            <Link to="/track">Track Order</Link>
            <Link to="/admin">Admin</Link>
          </div>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Contact</h3>
          <p className="text-sm text-gray-600">Email: support@get-tech.example</p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/track" element={<Track />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={localStorage.getItem("admin_token") ? <AdminDashboard /> : <Navigate to="/admin" replace />} />
          <Route path="/admin/products" element={localStorage.getItem("admin_token") ? <AdminProducts /> : <Navigate to="/admin" replace />} />
          <Route path="/admin/coupons" element={localStorage.getItem("admin_token") ? <AdminCoupons /> : <Navigate to="/admin" replace />} />
          <Route path="/admin/orders" element={localStorage.getItem("admin_token") ? <AdminOrders /> : <Navigate to="/admin" replace />} />
          <Route path="/admin/users" element={localStorage.getItem("admin_token") ? <AdminUsers /> : <Navigate to="/admin" replace />} />
          <Route path="/admin/reviews" element={localStorage.getItem("admin_token") ? <AdminReviews /> : <Navigate to="/admin" replace />} />
          <Route path="/admin/settings" element={localStorage.getItem("admin_token") ? <AdminSettings /> : <Navigate to="/admin" replace />} />
          <Route path="/admin/setting4" element={localStorage.getItem("admin_token") ? <AdminSettings /> : <Navigate to="/admin" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
