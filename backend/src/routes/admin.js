import express from "express";
import jwt from "jsonwebtoken";
import { supabase } from "../supabase.js";
import bcrypt from "bcryptjs";

const router = express.Router();
const adminEmailEnv = process.env.ADMIN_EMAIL;
const adminPasswordEnv = process.env.ADMIN_PASSWORD;
const jwtSecret = process.env.JWT_SECRET || "change-me";

const authMiddleware = (req, res, next) => {
  const hdr = req.headers.authorization;
  if (!hdr || !hdr.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  const token = hdr.slice(7);
  try {
    const payload = jwt.verify(token, jwtSecret);
    if (payload?.role !== "admin") return res.status(401).json({ error: "Unauthorized" });
    req.admin = payload;
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
};

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Missing credentials" });
  try {
    const { data: user, error } = await supabase.from("users").select("*").eq("email", email).eq("role", "admin").single();
    if (user && !error) {
      const ok = await bcrypt.compare(password, user.password || "");
      if (!ok) return res.status(401).json({ error: "Invalid credentials" });
      const token = jwt.sign({ email, role: "admin" }, jwtSecret, { expiresIn: "12h" });
      return res.json({ token });
    }
    if (email === adminEmailEnv && adminPasswordEnv && password === adminPasswordEnv) {
      try {
        const hash = await bcrypt.hash(adminPasswordEnv, 10);
        await supabase.from("users").insert({ name: "Admin", email, role: "admin", password: hash }).select("*");
      } catch {}
      const token = jwt.sign({ email, role: "admin" }, jwtSecret, { expiresIn: "12h" });
      return res.json({ token });
    }
    return res.status(401).json({ error: "Invalid credentials" });
  } catch {
    if (email === adminEmailEnv && adminPasswordEnv && password === adminPasswordEnv) {
      const token = jwt.sign({ email, role: "admin" }, jwtSecret, { expiresIn: "12h" });
      return res.json({ token });
    }
    return res.status(401).json({ error: "Invalid credentials" });
  }
});

router.get("/summary", authMiddleware, async (_req, res, next) => {
  try {
    const { data: orders } = await supabase.from("orders").select("status,total,created_at");
    const totalOrders = orders?.length || 0;
    const totalSales = orders?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;
    const pendingOrders = orders?.filter((o) => o.status === "Pending").length || 0;
    const today = new Date().toISOString().slice(0, 10);
    const todaysOrders = orders?.filter((o) => (o.created_at || "").slice(0, 10) === today).length || 0;
    res.json({ totalOrders, totalSales, pendingOrders, todaysOrders });
  } catch (err) {
    next(err);
  }
});

router.get("/products", authMiddleware, async (_req, res, next) => {
  try {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    next(err);
  }
});

router.post("/products", authMiddleware, async (req, res, next) => {
  try {
    const payload = req.body;
    const { data, error } = await supabase.from("products").insert(payload).select("*").single();
    if (error) {
      const msg = String(error.message || "");
      if (msg.includes("Could not find the table 'public.products'")) {
        return res.status(400).json({ error: "Products table missing. Apply schema at backend/db/schema.sql in Supabase." });
      }
      throw error;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.put("/products/:id", authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const payload = req.body;
    const { data, error } = await supabase.from("products").update(payload).eq("id", id).select("*").single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.delete("/products/:id", authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get("/orders", authMiddleware, async (_req, res, next) => {
  try {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    next(err);
  }
});

router.put("/orders/:id/status", authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!allowed.includes(status)) return res.status(400).json({ error: "Invalid status" });
    const { data, error } = await supabase.from("orders").update({ status }).eq("id", id).select("*").single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get("/coupons", authMiddleware, async (_req, res, next) => {
  try {
    const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    next(err);
  }
});

router.post("/coupons", authMiddleware, async (req, res, next) => {
  try {
    const payload = req.body;
    const { data, error } = await supabase.from("coupons").insert(payload).select("*").single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get("/settings", authMiddleware, async (_req, res, next) => {
  try {
    const { data } = await supabase.from("settings").select("*").limit(1);
    res.json((data && data[0]) || { shop_name: "GET – Get Everything Tech", contact_email: "support@get-tech.example" });
  } catch (err) {
    next(err);
  }
});

router.put("/settings", authMiddleware, async (req, res, next) => {
  try {
    const payload = req.body || {};
    const { data } = await supabase.from("settings").select("*").limit(1);
    if (data && data[0]) {
      const { data: updated } = await supabase.from("settings").update({ shop_name: payload.shop_name, contact_email: payload.contact_email }).eq("id", data[0].id).select("*").single();
      return res.json(updated);
    } else {
      const { data: created } = await supabase.from("settings").insert({ shop_name: payload.shop_name, contact_email: payload.contact_email }).select("*").single();
      return res.json(created);
    }
  } catch (err) {
    next(err);
  }
});

router.put("/password", authMiddleware, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) return res.status(400).json({ error: "Missing fields" });
    const email = req.admin?.email;
    const { data: user } = await supabase.from("users").select("*").eq("email", email).eq("role", "admin").single();
    if (!user) return res.status(400).json({ error: "Admin not found" });
    const ok = await bcrypt.compare(currentPassword, user.password || "");
    if (!ok) return res.status(401).json({ error: "Invalid current password" });
    const hash = await bcrypt.hash(newPassword, 10);
    const { error } = await supabase.from("users").update({ password: hash }).eq("id", user.id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get("/users", authMiddleware, async (_req, res, next) => {
  try {
    const { data, error } = await supabase.from("users").select("id,name,email,role,created_at").order("created_at", { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    next(err);
  }
});

router.put("/users/:id/role", authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body || {};
    const allowed = ["admin", "customer"];
    if (!allowed.includes(role)) return res.status(400).json({ error: "Invalid role" });
    const { data, error } = await supabase.from("users").update({ role }).eq("id", id).select("id,name,email,role").single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get("/reviews", authMiddleware, async (_req, res, next) => {
  try {
    const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    next(err);
  }
});

router.delete("/reviews/:id", authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
