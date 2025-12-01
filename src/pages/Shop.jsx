import React, { useEffect, useState } from "react";
import "./cart.css"; // optional styles

export default function CartPage() {
  const [cart, setCart] = useState([]);
  const [checkoutMode, setCheckoutMode] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  // Load cart
  useEffect(() => {
    const c = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(c);
  }, []);

  const updateQty = (id, qty) => {
    if (qty < 1) return;

    const newCart = cart.map((item) =>
      item.id === id ? { ...item, qty } : item
    );

    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const removeItem = (id) => {
    const newCart = cart.filter((item) => item.id !== id);
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  // Checkout
  const placeOrder = () => {
    if (!form.name || !form.phone || !form.address || !form.city || !form.pincode) {
      alert("Please fill all shipping fields");
      return;
    }

    const order = {
      id: "ORD-" + Date.now(),
      items: cart,
      total,
      shipping: { ...form },
      createdAt: Date.now(),
      status: "Pending",
    };

    const allOrders = JSON.parse(localStorage.getItem("orders") || "[]");
    allOrders.push(order);
    localStorage.setItem("orders", JSON.stringify(allOrders));

    // clear cart
    localStorage.setItem("cart", "[]");
    setCart([]);

    alert("Your order has been placed!");
    setCheckoutMode(false);
  };

  return (
    <div className="cart-page">
      <h1>🛒 Your Cart</h1>

      {cart.length === 0 && (
        <p>Your cart is empty. Go customize a jersey!</p>
      )}

      {!checkoutMode && cart.length > 0 && (
        <>
          <div className="cart-grid">
            {cart.map((item) => (
              <div className="cart-card" key={item.id}>
                <div className="card-images">
                  <img src={item.screenshots?.front} alt="front" />
                  <img src={item.screenshots?.back} alt="back" />
                </div>

                <h3>{item.title}</h3>
                <p>₹{item.price}</p>

                <div className="qty-row">
                  <button onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
                  <span>{item.qty}</span>
                  <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                </div>

                <button className="remove-btn" onClick={() => removeItem(item.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Summary</h2>
            <p>Total Items: {cart.length}</p>
            <p className="total-price">Total: ₹{total}</p>
            <button className="checkout-btn" onClick={() => setCheckoutMode(true)}>
              Proceed to Checkout
            </button>
          </div>
        </>
      )}

      {/* Checkout Form */}
      {checkoutMode && (
        <div className="checkout-box">
          <h2>Checkout</h2>

          <label>Name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <label>Phone</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          <label>Address</label>
          <textarea
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />

          <label>City</label>
          <input
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />

          <label>Pincode</label>
          <input
            value={form.pincode}
            onChange={(e) => setForm({ ...form, pincode: e.target.value })}
          />

          <h3 className="order-total">Order Total: ₹{total}</h3>

          <button className="place-btn" onClick={placeOrder}>Place Order</button>
          <button className="back-btn" onClick={() => setCheckoutMode(false)}>Back</button>
        </div>
      )}
    </div>
  );
}
