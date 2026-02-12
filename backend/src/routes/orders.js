import express from "express";
import { supabase, supabaseReady } from "../supabase.js";
import { nanoid } from "nanoid";
import { mockCheckout, mockOrders } from "../mock.js";

const router = express.Router();

router.post("/checkout", async (req, res, next) => {
  try {
    const {
      items,
      customer,
      paymentMethod,
      notes,
      couponCode
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "No items to checkout" });
    }

    if (!supabaseReady) {
      try {
        const order = mockCheckout({ items, customer, paymentMethod });
        return res.json({ ok: true, order_id: order.id, email: order.customer_email, total: order.total });
      } catch (e) {
        return res.status(400).json({ error: e.message || "Checkout failed" });
      }
    }

    const orderId = nanoid(12);
    let total = 0;

    for (const it of items) {
      if (!it.product_id || !it.quantity) {
        return res.status(400).json({ error: "Invalid item in cart" });
      }
      const { data: product, error: pErr } = await supabase.from("products").select("price, stock").eq("id", it.product_id).single();
      if (pErr) throw pErr;
      if (!product) return res.status(400).json({ error: "Product not found" });
      if (product.stock < it.quantity) return res.status(400).json({ error: "Insufficient stock" });
      total += product.price * it.quantity;
    }

    let discountApplied = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const { data: coupon } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", couponCode)
        .lte("min_order", total)
        .single();
      const now = new Date();
      if (coupon && (!coupon.expiry || new Date(coupon.expiry) > now)) {
        if (coupon.type === "percent") {
          discountApplied = Math.round((total * (coupon.value || 0)) / 100);
        } else if (coupon.type === "fixed") {
          discountApplied = Math.min(total, coupon.value || 0);
        }
        appliedCoupon = coupon;
        total = total - discountApplied;
        if (total < 0) total = 0;
      }
    }

    const { data: order, error: oErr } = await supabase
      .from("orders")
      .insert({
        id: orderId,
        status: "Pending",
        total,
        payment_method: paymentMethod || "COD",
        notes: notes || null,
        customer_name: customer?.name || "",
        customer_email: customer?.email || "",
        customer_phone: customer?.phone || "",
        customer_address: customer?.address || "",
        coupon_code: appliedCoupon?.code || null,
        discount_applied: discountApplied || 0
      })
      .select("*")
      .single();
    if (oErr) throw oErr;

    const itemsPayload = items.map((it) => ({
      order_id: orderId,
      product_id: it.product_id,
      quantity: it.quantity,
      price_each: it.price_each || null
    }));

    const { error: iErr } = await supabase.from("order_items").insert(itemsPayload);
    if (iErr) throw iErr;

    for (const it of items) {
      await supabase.rpc("decrement_stock", { p_id: it.product_id, p_qty: it.quantity }).catch(() => {});
    }

    if (appliedCoupon) {
      await supabase
        .from("coupons")
        .update({
          usage_count: (appliedCoupon.usage_count || 0) + 1,
          revenue_impact: (appliedCoupon.revenue_impact || 0) + discountApplied
        })
        .eq("id", appliedCoupon.id)
        .catch(() => {});
    }

    res.json({ ok: true, order_id: orderId, email: order.customer_email, total });
  } catch (err) {
    next(err);
  }
});

router.get("/track", async (req, res, next) => {
  try {
    const { email, orderId } = req.query;
    if (!email || !orderId) {
      return res.status(400).json({ error: "Email and Order ID required" });
    }
    if (!supabaseReady) {
      const order = mockOrders.get(orderId);
      if (!order || order.customer_email !== email) return res.status(404).json({ error: "Order not found" });
      return res.json(order);
    }
    const { data: order, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("customer_email", email)
      .single();
    if (error) throw error;
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (err) {
    next(err);
  }
});

export default router;
