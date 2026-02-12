import express from "express";
import { supabase, supabaseReady } from "../supabase.js";
import { mockProducts } from "../mock.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const {
      search = "",
      category,
      inStock,
      priceMin,
      priceMax,
      sort
    } = req.query;

    if (!supabaseReady) {
      let items = [...mockProducts];
      if (search) items = items.filter((p) => p.name.toLowerCase().includes(String(search).toLowerCase()));
      if (category) items = items.filter((p) => p.category === category);
      if (inStock === "true") items = items.filter((p) => p.stock > 0);
      if (inStock === "false") items = items.filter((p) => p.stock === 0);
      if (priceMin) items = items.filter((p) => p.price >= Number(priceMin));
      if (priceMax) items = items.filter((p) => p.price <= Number(priceMax));
      if (sort === "price_asc") items.sort((a, b) => a.price - b.price);
      else if (sort === "price_desc") items.sort((a, b) => b.price - a.price);
      else if (sort === "popularity") items.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      else if (sort === "newest") items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return res.json(items.slice(0, 48));
    }

    let query = supabase.from("products").select("*");

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }
    if (category) {
      query = query.eq("category", category);
    }
    if (inStock === "true") {
      query = query.gt("stock", 0);
    }
    if (inStock === "false") {
      query = query.eq("stock", 0);
    }
    if (priceMin) {
      query = query.gte("price", Number(priceMin));
    }
    if (priceMax) {
      query = query.lte("price", Number(priceMax));
    }
    if (sort) {
      if (sort === "price_asc") query = query.order("price", { ascending: true });
      else if (sort === "price_desc") query = query.order("price", { ascending: false });
      else if (sort === "popularity") query = query.order("popularity", { ascending: false });
      else if (sort === "newest") query = query.order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const { data, error } = await query.limit(48);
    if (error) {
      const msg = String(error.message || "");
      if (msg.includes("Could not find the table 'public.products'")) {
        return res.status(400).json({ error: "Products table missing. Apply schema at backend/db/schema.sql in Supabase." });
      }
      throw error;
    }

    res.json(data || []);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!supabaseReady) {
      const product = mockProducts.find((p) => p.id === id);
      if (!product) return res.status(404).json({ error: "Product not found" });
      return res.json({ ...product, reviews: [] });
    }
    const { data, error } = await supabase.from("products").select("*").eq("id", id).single();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: "Product not found" });
    const { data: reviews } = await supabase.from("reviews").select("*").eq("product_id", id).order("created_at", { ascending: false });
    res.json({ ...data, reviews: reviews || [] });
  } catch (err) {
    next(err);
  }
});

export default router;
