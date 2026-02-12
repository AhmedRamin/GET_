export const mockProducts = [
  { id: "mock-1", name: "GET Phone X", description: "Premium smartphone", price: 899, category: "Phones", type: "Premium", stock: 25, image_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9", popularity: 95, created_at: new Date().toISOString() },
  { id: "mock-2", name: "GET Budget Phone A1", description: "Affordable smartphone", price: 199, category: "Phones", type: "Budget", stock: 120, image_url: "https://images.unsplash.com/photo-1517059224940-d4af9eec41e2", popularity: 80, created_at: new Date().toISOString() },
  { id: "mock-3", name: "GET Laptop Pro 14", description: "Powerful laptop for creators", price: 1599, category: "Laptops", type: "Premium", stock: 10, image_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8", popularity: 88, created_at: new Date().toISOString() },
  { id: "mock-4", name: "GET Wireless Earbuds", description: "Budget-friendly earbuds", price: 49, category: "Accessories", type: "Budget", stock: 300, image_url: "https://images.unsplash.com/photo-1518441902117-f2b7c408cfff", popularity: 70, created_at: new Date().toISOString() }
];

export const mockOrders = new Map();

export const mockCheckout = ({ items, customer, paymentMethod }) => {
  const orderId = `MOCK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  let total = 0;
  for (const it of items) {
    const p = mockProducts.find((x) => x.id === it.product_id);
    if (!p) throw new Error("Product not found");
    if (p.stock < it.quantity) throw new Error("Insufficient stock");
    total += p.price * it.quantity;
    p.stock = Math.max(0, p.stock - it.quantity);
  }
  const order = {
    id: orderId,
    status: "Pending",
    total,
    payment_method: paymentMethod || "COD",
    customer_email: customer?.email || "",
    created_at: new Date().toISOString()
  };
  mockOrders.set(orderId, order);
  return order;
};
