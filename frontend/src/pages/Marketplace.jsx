import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [inStock, setInStock] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sort, setSort] = useState("");

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    if (inStock) params.inStock = inStock;
    if (priceMin) params.priceMin = priceMin;
    if (priceMax) params.priceMax = priceMax;
    if (sort) params.sort = sort;
    axios.get("/api/products", { params }).then((res) => setProducts(res.data || [])).catch(() => {});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Marketplace</h1>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <input className="border rounded px-3 py-2 md:col-span-2" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="border rounded px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          <option>Phones</option>
          <option>Laptops</option>
          <option>Accessories</option>
        </select>
        <select className="border rounded px-3 py-2" value={inStock} onChange={(e) => setInStock(e.target.value)}>
          <option value="">Stock</option>
          <option value="true">In Stock</option>
          <option value="false">Out of Stock</option>
        </select>
        <select className="border rounded px-3 py-2" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort</option>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
          <option value="popularity">Popularity</option>
          <option value="newest">Newest</option>
        </select>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
        {products.map((p) => (
          <div key={p.id} className="bg-white border rounded-lg overflow-hidden">
            <img src={p.image_url} alt={p.name} className="h-40 w-full object-cover" />
            <div className="p-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">{p.name}</h3>
                <span className="text-get-600 font-semibold">${p.price}</span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                {p.type === "Premium" ? <span className="badge-premium">Premium</span> : <span className="badge-budget">Budget</span>}
                <span className="text-xs text-gray-600">{p.stock > 0 ? "In Stock" : "Out of Stock"}</span>
              </div>
              <Link to={`/product/${p.id}`} className="mt-2 inline-block text-get-600 hover:underline">View Details</Link>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <button onClick={load} className="bg-get-600 text-white px-4 py-2 rounded">Apply</button>
      </div>
    </div>
  );
}
