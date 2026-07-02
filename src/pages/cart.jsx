import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

// ─── DEMO CART ITEMS (seeded from shoes.json data) ───────────────────────────
const INITIAL_CART = [
  {
    id: "shoe-009",
    title: "Ben & Jerry's x Nike Dunk Low SB 'Chunky Dunky'",
    brand: "Nike",
    price: 1188,
    image_url: "/shoes/shoe-009.png",
    primary_color_hex: "#fbb807",
    size: "10",
    quantity: 1,
    product_url: "https://www.goat.com/sneakers/ben-jerry-s-x-dunk-low-sb-chunky-dunky-cu3244-100",
  },
  {
    id: "shoe-012",
    title: "Nike Dunk Low Pro SB 'Freddy Krueger'",
    brand: "Nike",
    price: 25059,
    image_url: "/shoes/shoe-012.png",
    primary_color_hex: "#dcccae",
    size: "9.5",
    quantity: 1,
    product_url: "https://www.goat.com/sneakers/dunk-low-pro-sb-freddy-krueger-313170-202",
  },
  {
    id: "shoe-035",
    title: "Jarritos x Nike Dunk Low SB",
    brand: "Nike",
    price: 404,
    image_url: "/shoes/shoe-035.png",
    primary_color_hex: "#1f735d",
    size: "11",
    quantity: 1,
    product_url: "https://www.goat.com/sneakers/jarritos-x-dunk-low-sb-fd0860-001",
  },
];

const US_SIZES = ["6","6.5","7","7.5","8","8.5","9","9.5","10","10.5","11","11.5","12","13","14"];

const spring = { type: "spring", stiffness: 400, damping: 30, mass: 1 };
const fastSpring = { type: "spring", stiffness: 600, damping: 36 };

// ─── FORMAT ──────────────────────────────────────────────────────────────────
const fmt = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function BackArrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M19 12H5M12 5l-7 7 7 7" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}

function CartItem({ item, onRemove, onSizeChange, onQtyChange, isLast }) {
  const [sizeOpen, setSizeOpen] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40, scale: 0.96 }}
      transition={spring}
      style={{
        display: "grid",
        gridTemplateColumns: "88px 1fr",
        gap: "20px",
        padding: "24px 0",
        borderBottom: isLast ? "none" : "1px solid rgba(0,0,0,0.07)",
        position: "relative",
      }}
    >
      {/* Image */}
      <div style={{
        width: "88px", height: "88px",
        background: "rgba(255,255,255,0.7)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderRadius: "16px",
        border: "1px solid rgba(255,255,255,0.5)",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
        boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
        overflow: "hidden",
      }}>
        <img
          src={item.image_url}
          alt={item.title}
          style={{ width: "80%", height: "80%", objectFit: "contain" }}
        />
      </div>

      {/* Info */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0 }}>
        {/* Brand */}
        <span style={{
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          fontSize: "9px", fontWeight: "500", letterSpacing: "0.18em",
          color: "#aaa", textTransform: "uppercase",
        }}>
          {item.brand}
        </span>

        {/* Title */}
        <p style={{
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          fontSize: "13px", fontWeight: "600", color: "#111",
          lineHeight: "1.3", margin: 0,
          overflow: "hidden", textOverflow: "ellipsis",
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
        }}>
          {item.title}
        </p>

        {/* Controls row */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px", flexWrap: "wrap" }}>
          {/* Size selector */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setSizeOpen(!sizeOpen)}
              style={{
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontSize: "11px", fontWeight: "500",
                background: "rgba(255,255,255,0.6)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(0,0,0,0.1)",
                borderRadius: "8px",
                padding: "5px 10px",
                cursor: "pointer",
                display: "flex", alignItems: "center", gap: "6px",
                color: "#333",
              }}
            >
              US {item.size}
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <AnimatePresence>
              {sizeOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={fastSpring}
                  style={{
                    position: "absolute",
                    top: "calc(100% + 6px)",
                    left: 0,
                    zIndex: 50,
                    background: "rgba(248,248,248,0.95)",
                    backdropFilter: "blur(40px)",
                    WebkitBackdropFilter: "blur(40px)",
                    border: "1px solid rgba(255,255,255,0.5)",
                    borderRadius: "12px",
                    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                    padding: "8px",
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "3px",
                    width: "180px",
                  }}
                >
                  {US_SIZES.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => { onSizeChange(item.id, sz); setSizeOpen(false); }}
                      style={{
                        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                        fontSize: "11px",
                        padding: "6px 4px",
                        borderRadius: "6px",
                        border: "none",
                        background: sz === item.size ? "#000" : "transparent",
                        color: sz === item.size ? "#fff" : "#444",
                        cursor: "pointer",
                        fontWeight: sz === item.size ? "600" : "400",
                        transition: "background 0.12s ease",
                      }}
                    >
                      {sz}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Qty stepper */}
          <div style={{
            display: "flex", alignItems: "center", gap: "0px",
            background: "rgba(255,255,255,0.6)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            border: "1px solid rgba(0,0,0,0.1)",
            borderRadius: "8px", overflow: "hidden",
          }}>
            <button
              onClick={() => onQtyChange(item.id, Math.max(0, item.quantity - 1))}
              style={{
                width: "28px", height: "28px", border: "none",
                background: "transparent", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#555", fontSize: "16px", fontWeight: "300",
              }}
            >−</button>
            <span style={{
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
              fontSize: "12px", fontWeight: "600", color: "#111",
              minWidth: "20px", textAlign: "center",
            }}>{item.quantity}</span>
            <button
              onClick={() => onQtyChange(item.id, item.quantity + 1)}
              style={{
                width: "28px", height: "28px", border: "none",
                background: "transparent", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#555", fontSize: "16px", fontWeight: "300",
              }}
            >+</button>
          </div>

          {/* Remove */}
          <button
            onClick={() => onRemove(item.id)}
            style={{
              background: "transparent", border: "none",
              cursor: "pointer", color: "#ccc", padding: "4px",
              display: "flex", alignItems: "center",
              transition: "color 0.15s ease",
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = "#c0392b"}
            onMouseLeave={(e) => e.currentTarget.style.color = "#ccc"}
            title="Remove"
          >
            <TrashIcon />
          </button>
        </div>
      </div>

      {/* Price — top right */}
      <div style={{
        position: "absolute", top: "24px", right: 0,
        textAlign: "right",
      }}>
        <span style={{
          fontFamily: "'Courier New', 'Courier', monospace",
          fontSize: "14px", fontWeight: "700", color: "#000",
          letterSpacing: "-0.02em",
        }}>
          {fmt(item.price * item.quantity)}
        </span>
      </div>
    </motion.div>
  );
}

// ─── RECEIPT SUMMARY ─────────────────────────────────────────────────────────
function ReceiptSummary({ items, onCheckout }) {
  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const shipping = subtotal > 500 ? 0 : 18;
  const fee = Math.round(subtotal * 0.095);
  const total = subtotal + shipping + fee;
  const [confirmed, setConfirmed] = useState(false);

  const handleCheckout = () => {
    setConfirmed(true);
    setTimeout(() => setConfirmed(false), 2400);
    onCheckout?.();
  };

  return (
    <div style={{
      background: "rgba(255,255,255,0.55)",
      backdropFilter: "blur(40px) saturate(180%)",
      WebkitBackdropFilter: "blur(40px) saturate(180%)",
      border: "1px solid rgba(255,255,255,0.55)",
      borderRadius: "20px",
      overflow: "hidden",
      boxShadow: "0 8px 40px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)",
      position: "sticky",
      top: "100px",
    }}>
      {/* Receipt header */}
      <div style={{
        padding: "20px 24px 14px",
        borderBottom: "1px dashed rgba(0,0,0,0.1)",
        display: "flex", justifyContent: "space-between", alignItems: "baseline",
      }}>
        <span style={{
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          fontSize: "9px", fontWeight: "500", letterSpacing: "0.22em",
          color: "#aaa", textTransform: "uppercase",
        }}>
          Order Summary
        </span>
        <span style={{
          fontFamily: "'Courier New', Courier, monospace",
          fontSize: "9px", color: "#ccc", letterSpacing: "0.05em",
        }}>
          #{Math.floor(Math.random() * 900000 + 100000)}
        </span>
      </div>

      {/* Line items */}
      <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: "0px" }}>
        {items.map((item, i) => (
          <div key={item.id} style={{
            display: "flex", justifyContent: "space-between", alignItems: "flex-start",
            padding: "8px 0",
            borderBottom: "1px solid rgba(0,0,0,0.045)",
          }}>
            <div style={{ flex: 1, paddingRight: "12px" }}>
              <p style={{
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontSize: "11px", fontWeight: "500", color: "#444",
                margin: 0, lineHeight: "1.4",
                overflow: "hidden", textOverflow: "ellipsis",
                display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
              }}>
                {item.title}
              </p>
              <span style={{
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontSize: "9px", color: "#bbb", letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}>
                US {item.size} · QTY {item.quantity}
              </span>
            </div>
            <span style={{
              fontFamily: "'Courier New', Courier, monospace",
              fontSize: "12px", fontWeight: "600", color: "#222",
              whiteSpace: "nowrap",
            }}>
              {fmt(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      {/* Totals block */}
      <div style={{
        padding: "0 24px 16px",
        borderTop: "1px dashed rgba(0,0,0,0.1)",
        paddingTop: "14px",
        display: "flex", flexDirection: "column", gap: "8px",
      }}>
        {[
          { label: "Subtotal", value: fmt(subtotal) },
          { label: "Shipping", value: shipping === 0 ? "FREE" : fmt(shipping) },
          { label: "Buyer's fee (9.5%)", value: fmt(fee) },
        ].map(({ label, value }) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
              fontSize: "11px", color: "#888",
            }}>{label}</span>
            <span style={{
              fontFamily: "'Courier New', Courier, monospace",
              fontSize: "12px", color: "#555",
            }}>{value}</span>
          </div>
        ))}
      </div>

      {/* Total */}
      <div style={{
        margin: "0 24px",
        padding: "14px 0",
        borderTop: "1.5px solid rgba(0,0,0,0.1)",
        borderBottom: "1px solid rgba(0,0,0,0.06)",
        display: "flex", justifyContent: "space-between", alignItems: "baseline",
      }}>
        <span style={{
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          fontSize: "12px", fontWeight: "600", color: "#000", letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}>Total</span>
        <motion.span
          key={total}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={fastSpring}
          style={{
            fontFamily: "'Courier New', Courier, monospace",
            fontSize: "20px", fontWeight: "700", color: "#000",
            letterSpacing: "-0.02em",
          }}
        >
          {fmt(total)}
        </motion.span>
      </div>

      {/* Checkout CTA */}
      <div style={{ padding: "16px 24px 20px" }}>
        <motion.button
          onClick={handleCheckout}
          whileHover={{ scale: 0.99, opacity: 0.88 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.15 }}
          style={{
            width: "100%",
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            fontSize: "12px", fontWeight: "700",
            letterSpacing: "0.14em", textTransform: "uppercase",
            background: confirmed ? "#27ae60" : "#000",
            color: "#fff",
            border: "none", borderRadius: "14px",
            padding: "15px 20px",
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            transition: "background 0.3s ease",
          }}
        >
          <span>{confirmed ? "Order Placed ✓" : "Checkout"}</span>
          {!confirmed && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          )}
        </motion.button>

        {/* Trust badges */}
        <div style={{ display: "flex", justifyContent: "center", gap: "16px", marginTop: "14px" }}>
          {["Authenticity Guaranteed", "Free Returns", "Secure Checkout"].map((label) => (
            <span key={label} style={{
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
              fontSize: "9px", color: "#bbb", letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}>{label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
      style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", padding: "80px 32px",
        textAlign: "center",
      }}
    >
      <div style={{
        width: "72px", height: "72px",
        background: "rgba(255,255,255,0.5)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderRadius: "50%",
        border: "1px solid rgba(0,0,0,0.06)",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: "24px",
      }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" strokeLinecap="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      </div>
      <h2 style={{
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontSize: "18px", fontWeight: "600", color: "#222",
        marginBottom: "8px",
      }}>Nothing here yet</h2>
      <p style={{
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontSize: "13px", color: "#aaa", lineHeight: "1.6",
        marginBottom: "28px", maxWidth: "260px",
      }}>
        Browse the grid and add pairs you want to your cart.
      </p>
      <Link href="/" style={{ textDecoration: "none" }}>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            fontSize: "12px", fontWeight: "600", letterSpacing: "0.12em",
            textTransform: "uppercase", background: "#000", color: "#fff",
            border: "none", borderRadius: "12px",
            padding: "13px 24px", cursor: "pointer",
            display: "inline-block",
          }}
        >
          Browse Sneakers →
        </motion.div>
      </Link>
    </motion.div>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function CartPage() {
  const [items, setItems] = useState(INITIAL_CART);

  const handleRemove = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleSizeChange = (id, size) => {
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, size } : i));
  };

  const handleQtyChange = (id, qty) => {
    if (qty === 0) { handleRemove(id); return; }
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, quantity: qty } : i));
  };

  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <>
      <Head>
        <title>Cart — Perfect Pair</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      {/* Topology-style background */}
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #f0f0f0 0%, #ebebeb 50%, #f2f0ee 100%)",
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
      }}>

        {/* ── HEADER ── */}
        <header style={{
          position: "sticky", top: 0, zIndex: 40,
          padding: "0 clamp(20px, 5vw, 60px)",
          height: "70px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "rgba(240,240,240,0.7)",
          backdropFilter: "blur(40px) saturate(200%)",
          WebkitBackdropFilter: "blur(40px) saturate(200%)",
          borderBottom: "1px solid rgba(255,255,255,0.4)",
        }}>
          {/* Logo / back link */}
          <Link href="/" style={{ textDecoration: "none" }}>
            <motion.div
              whileHover={{ x: -2 }}
              transition={{ duration: 0.2 }}
              style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
            >
              <span style={{ color: "#bbb" }}><BackArrow /></span>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", gap: "5px", alignItems: "baseline" }}>
                  <span style={{ fontSize: "14px", fontWeight: "700", letterSpacing: "0.12em", color: "#000", textTransform: "uppercase" }}>PERFECT</span>
                  <span style={{ fontSize: "14px", fontWeight: "300", letterSpacing: "0.12em", color: "#000", textTransform: "uppercase" }}>PAIR</span>
                </div>
                <span style={{ fontSize: "7px", fontWeight: "400", letterSpacing: "0.2em", color: "#999", textTransform: "uppercase" }}>Est. 2026</span>
              </div>
            </motion.div>
          </Link>

          {/* Cart label */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "11px", fontWeight: "500", letterSpacing: "0.12em", color: "#888", textTransform: "uppercase" }}>
              Cart
            </span>
            {totalCount > 0 && (
              <motion.span
                key={totalCount}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={fastSpring}
                style={{
                  width: "20px", height: "20px",
                  background: "#000", color: "#fff",
                  borderRadius: "50%",
                  fontSize: "10px", fontWeight: "700",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                {totalCount}
              </motion.span>
            )}
          </div>
        </header>

        {/* ── PAGE CONTENT ── */}
        <main style={{ padding: "40px clamp(20px, 5vw, 60px) 80px", maxWidth: "1100px", margin: "0 auto" }}>

          {/* Page title */}
          <div style={{ marginBottom: "36px" }}>
            <h1 style={{
              fontSize: "clamp(26px, 4vw, 38px)",
              fontWeight: "700",
              letterSpacing: "-0.02em",
              color: "#000",
              margin: "0 0 4px",
            }}>
              {items.length > 0 ? `Your Cart (${totalCount})` : "Your Cart"}
            </h1>
            {items.length > 0 && (
              <p style={{ fontSize: "12px", color: "#aaa", margin: 0, letterSpacing: "0.04em" }}>
                Prices reflect current market value · Authenticated on delivery
              </p>
            )}
          </div>

          {items.length === 0 ? (
            <EmptyCart />
          ) : (
            <div className="cart-layout">

              {/* ── LEFT: Items ── */}
              <div>
                {/* Section label */}
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  marginBottom: "4px",
                  paddingBottom: "10px",
                  borderBottom: "1px solid rgba(0,0,0,0.08)",
                }}>
                  <span style={{ fontSize: "9px", fontWeight: "500", letterSpacing: "0.2em", color: "#bbb", textTransform: "uppercase" }}>
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                  <button
                    onClick={() => setItems([])}
                    style={{
                      fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                      fontSize: "9px", fontWeight: "500", letterSpacing: "0.14em",
                      color: "#ccc", textTransform: "uppercase",
                      background: "none", border: "none", cursor: "pointer",
                      transition: "color 0.15s",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = "#c0392b"}
                    onMouseLeave={(e) => e.currentTarget.style.color = "#ccc"}
                  >
                    Clear all
                  </button>
                </div>

                {/* Item list */}
                <AnimatePresence mode="popLayout">
                  {items.map((item, i) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      onRemove={handleRemove}
                      onSizeChange={handleSizeChange}
                      onQtyChange={handleQtyChange}
                      isLast={i === items.length - 1}
                    />
                  ))}
                </AnimatePresence>

                {/* "You may also like" hint */}
                <motion.div
                  layout
                  style={{
                    marginTop: "28px",
                    padding: "16px 20px",
                    background: "rgba(255,255,255,0.4)",
                    backdropFilter: "blur(16px)",
                    WebkitBackdropFilter: "blur(16px)",
                    border: "1px solid rgba(255,255,255,0.5)",
                    borderRadius: "14px",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontSize: "12px", fontWeight: "600", color: "#333" }}>
                      More drops to explore
                    </p>
                    <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#aaa" }}>
                      144 sneakers in the grid
                    </p>
                  </div>
                  <Link href="/" style={{ textDecoration: "none" }}>
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      style={{
                        fontSize: "11px", fontWeight: "600", letterSpacing: "0.1em",
                        textTransform: "uppercase", background: "#000", color: "#fff",
                        borderRadius: "10px", padding: "9px 16px",
                        cursor: "pointer", whiteSpace: "nowrap",
                      }}
                    >
                      Browse →
                    </motion.div>
                  </Link>
                </motion.div>
              </div>

              {/* ── RIGHT: Receipt ── */}
              <div>
                <ReceiptSummary items={items} />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── RESPONSIVE LAYOUT ── */}
      <style>{`
        * { box-sizing: border-box; }

        .cart-layout {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 32px;
          align-items: start;
        }

        @media (max-width: 900px) {
          .cart-layout {
            grid-template-columns: 1fr 300px;
            gap: 24px;
          }
        }

        @media (max-width: 680px) {
          .cart-layout {
            grid-template-columns: 1fr;
            gap: 28px;
          }
        }
      `}</style>
    </>
  );
}