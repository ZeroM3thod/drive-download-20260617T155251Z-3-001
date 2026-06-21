import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── SPRING CONFIG (matches GridUI.jsx) ───────────────────────────────────────
const panelSpring = {
  type: "spring",
  stiffness: 340,
  damping: 32,
  mass: 1,
};

const itemSpring = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 1,
};

// ─── SIZE CHARTS ──────────────────────────────────────────────────────────────
const US_SIZES = [
  "6", "6.5", "7", "7.5", "8", "8.5", "9",
  "9.5", "10", "10.5", "11", "11.5", "12", "13", "14",
];
// Randomly mark ~25% unavailable for demo
const buildUnavailSet = (seed) => {
  const unavail = new Set();
  US_SIZES.forEach((s, i) => {
    if ((i * 7 + seed) % 4 === 0) unavail.add(s);
  });
  return unavail;
};

// ─── MOCK MARKET DATA (in a real app: fetched from an API) ───────────────────
function buildMarketData(priceStr) {
  const base = parseInt((priceStr || "100").replace(/[$,]/g, "")) || 100;
  return {
    lastSale: priceStr || "—",
    high12m: `$${Math.round(base * 1.38).toLocaleString()}`,
    low12m: `$${Math.round(base * 0.84).toLocaleString()}`,
    resellIdx: priceStr
      ? `${(base / 110).toFixed(1)}×`
      : "—",
    asks: Math.floor(Math.random() * 220 + 30),
    bids: Math.floor(Math.random() * 180 + 20),
  };
}

// ─── DESCRIPTION GENERATOR ───────────────────────────────────────────────────
function generateDesc(shoe) {
  const collab = shoe.title.includes("x")
    ? shoe.title.split("x")[0].trim()
    : null;
  if (collab) {
    return `A landmark collaboration between ${collab} and ${shoe.brand}. Part of an exclusive limited drop, this pair has become one of the most discussed releases in the resale market — balancing wearability with serious collector appeal.`;
  }
  return `${shoe.title} — a standout from the ${shoe.brand} archive. Known for its refined silhouette and premium materials, this colorway has sustained strong demand in the secondary market since its original release.`;
}

// ─── TAG BUILDER ─────────────────────────────────────────────────────────────
function buildTags(shoe) {
  const tags = [shoe.brand];
  if (shoe.title.toLowerCase().includes("jordan")) tags.push("Jordan");
  if (shoe.title.toLowerCase().includes("dunk")) tags.push("Dunk");
  if (shoe.title.toLowerCase().includes("sb")) tags.push("SB");
  if (shoe.title.toLowerCase().includes("collab") || shoe.title.includes(" x "))
    tags.push("Collab");
  if (shoe.primary_color) tags.push(shoe.primary_color.replace("_", " "));
  return [...new Set(tags)].slice(0, 5);
}

// ─── STAR RATING ─────────────────────────────────────────────────────────────
function StarRating({ rating }) {
  return (
    <div style={{ display: "flex", gap: "2px", alignItems: "center" }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill={n <= Math.round(rating) ? "#000" : "none"}
          stroke={n <= Math.round(rating) ? "#000" : "#ccc"}
          strokeWidth="1.8"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

// ─── SIZE BUTTON ─────────────────────────────────────────────────────────────
function SizeButton({ size, selected, unavailable, onClick }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      disabled={unavailable}
      whileHover={!unavailable ? { scale: 1.06 } : {}}
      whileTap={!unavailable ? { scale: 0.94 } : {}}
      transition={itemSpring}
      style={{
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontSize: "11px",
        fontWeight: "500",
        border: selected
          ? "1.5px solid #000"
          : "1px solid rgba(0,0,0,0.12)",
        background: selected
          ? "#000"
          : unavailable
          ? "transparent"
          : "rgba(255,255,255,0.6)",
        color: selected ? "#fff" : unavailable ? "#ccc" : "#333",
        borderRadius: "8px",
        padding: "8px 4px",
        cursor: unavailable ? "not-allowed" : "pointer",
        textAlign: "center",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        position: "relative",
        overflow: "hidden",
        transition: "background 0.15s ease, color 0.15s ease, border-color 0.15s ease",
      }}
    >
      {unavailable && (
        <span
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%) rotate(-45deg)",
            width: "120%",
            height: "1px",
            background: "rgba(0,0,0,0.12)",
            display: "block",
          }}
        />
      )}
      {size}
    </motion.button>
  );
}

// ─── COLOR SWATCH ─────────────────────────────────────────────────────────────
function Swatch({ hex, active, onClick }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.9 }}
      transition={itemSpring}
      style={{
        width: "18px",
        height: "18px",
        borderRadius: "50%",
        background: hex,
        border: "1.5px solid rgba(0,0,0,0.1)",
        cursor: "pointer",
        boxShadow: active
          ? "0 0 0 2px white, 0 0 0 3.5px rgba(0,0,0,0.55)"
          : "none",
        transition: "box-shadow 0.15s ease",
        padding: 0,
        outline: "none",
      }}
    />
  );
}

// ─── MARKET STAT CELL ─────────────────────────────────────────────────────────
function StatCell({ value, label }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.55)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        padding: "12px 14px",
        display: "flex",
        flexDirection: "column",
        gap: "3px",
      }}
    >
      <span
        style={{
          fontSize: "15px",
          fontWeight: "700",
          color: "#000",
          letterSpacing: "-0.01em",
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontSize: "9px",
          fontWeight: "500",
          color: "#aaa",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
}

// ─── THUMBNAIL ────────────────────────────────────────────────────────────────
function Thumb({ src, selected, onClick }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      style={{
        width: "52px",
        height: "52px",
        borderRadius: "10px",
        background: "rgba(255,255,255,0.7)",
        border: selected
          ? "1.5px solid #000"
          : "1px solid rgba(0,0,0,0.08)",
        overflow: "hidden",
        cursor: "pointer",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        transition: "border-color 0.15s ease",
      }}
    >
      <img
        src={src}
        alt=""
        style={{
          width: "80%",
          height: "80%",
          objectFit: "contain",
          display: "block",
        }}
      />
    </motion.button>
  );
}

// ─── CTA BUTTON ───────────────────────────────────────────────────────────────
function CtaButton({ primary, children, onClick, icon }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 0.99, opacity: primary ? 0.86 : 1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15 }}
      style={{
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontSize: "13px",
        fontWeight: primary ? "700" : "600",
        letterSpacing: primary ? "0.12em" : "0.08em",
        textTransform: "uppercase",
        background: primary ? "#000" : "rgba(255,255,255,0.5)",
        backdropFilter: primary ? "none" : "blur(16px)",
        WebkitBackdropFilter: primary ? "none" : "blur(16px)",
        color: primary ? "#fff" : "#333",
        border: primary
          ? "none"
          : "1px solid rgba(0,0,0,0.12)",
        borderRadius: "16px",
        padding: "16px 22px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <span>{children}</span>
      <span
        style={{
          width: "22px",
          height: "22px",
          borderRadius: "50%",
          background: primary
            ? "rgba(255,255,255,0.15)"
            : "rgba(0,0,0,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </span>
    </motion.button>
  );
}

// ─── HOLOGRAPHIC SHIMMER LAYER ────────────────────────────────────────────────
function HoloShimmer({ active }) {
  const shimmerStyle = {
    position: "absolute",
    inset: 0,
    borderRadius: "12px",
    background:
      "linear-gradient(135deg, transparent 20%, rgba(132,180,255,0.06) 40%, rgba(180,255,220,0.08) 50%, rgba(255,200,180,0.06) 60%, transparent 80%)",
    pointerEvents: "none",
    animation: "shimmer 3s ease-in-out infinite",
    opacity: active ? 1 : 0,
    transition: "opacity 0.4s ease",
  };
  return (
    <>
      <style>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(-1.2deg); }
          50% { transform: translateY(-10px) rotate(1deg); }
        }
      `}</style>
      <div style={shimmerStyle} />
    </>
  );
}

// ─── PRICE MARKUP TAG ─────────────────────────────────────────────────────────
function PriceTag({ priceStr, retailStr = "$110" }) {
  const price = parseInt((priceStr || "0").replace(/[$,]/g, ""));
  const retail = parseInt(retailStr.replace(/[$,]/g, ""));
  if (!price || !retail) return null;
  const mult = (price / retail).toFixed(1);
  return (
    <span
      style={{
        fontSize: "9px",
        fontWeight: "600",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        background: "rgba(0,0,0,0.06)",
        color: "#555",
        padding: "3px 9px",
        borderRadius: "10px",
      }}
    >
      {mult}× retail
    </span>
  );
}

// ─── LIVE INDICATOR ──────────────────────────────────────────────────────────
function LiveIndicator() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginTop: "14px",
        padding: "8px 12px",
        borderRadius: "10px",
        background: "rgba(255,255,255,0.35)",
        border: "1px solid rgba(0,0,0,0.06)",
        width: "fit-content",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
    >
      <span
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          background: "#22c55e",
          animation: "pulse 2s ease-in-out infinite",
          display: "block",
        }}
      />
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
      `}</style>
      <span
        style={{
          fontSize: "10px",
          fontWeight: "500",
          color: "#888",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        Live pricing via{" "}
        <strong style={{ color: "#333" }}>GOAT</strong>
      </span>
    </div>
  );
}

// ─── SECTION LABEL ────────────────────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <div
      style={{
        fontSize: "9px",
        fontWeight: "500",
        letterSpacing: "0.16em",
        color: "#aaa",
        textTransform: "uppercase",
        marginBottom: "10px",
      }}
    >
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * ProductDetail
 *
 * A frosted-glass sheet that slides up from the bottom of the 3D grid,
 * matching the Perfect Pair design system exactly:
 * – Helvetica Neue type hierarchy
 * – Frosted glass backdrop-filter panels
 * – Spring physics via framer-motion
 * – Holographic shimmer shader reference (CSS approximation)
 * – Island control bar integration
 *
 * Props:
 *   shoe          — the shoe data object from shoes.json (or null to close)
 *   relatedShoes  — array of nearby shoe objects for the thumbnail strip
 *   onClose       — callback when user dismisses
 *   onBuy         — callback when Buy button is clicked
 *   onSave        — callback when Save is clicked
 */
export default function ProductDetail({
  shoe,
  relatedShoes = [],
  onClose,
  onBuy,
  onSave,
}) {
  const [selectedSize, setSelectedSize] = useState(null);
  const [activeThumb, setActiveThumb] = useState(0);
  const [activeSwatch, setActiveSwatch] = useState(0);
  const [saved, setSaved] = useState(false);
  const panelRef = useRef(null);

  // Derive market data
  const market = shoe ? buildMarketData(shoe.price) : null;

  // Reset local state when shoe changes
  useEffect(() => {
    setSelectedSize(null);
    setActiveThumb(0);
    setActiveSwatch(0);
    setSaved(false);
  }, [shoe?.product_url]);

  // Keyboard: Escape closes
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && shoe) onClose?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [shoe, onClose]);

  const unavailSet = shoe
    ? buildUnavailSet(
        shoe.title.charCodeAt(0) + shoe.title.length
      )
    : new Set();

  const swatches = shoe
    ? [
        shoe.primary_color_hex,
        // Generate 2–3 complementary tones for demo
        lighten(shoe.primary_color_hex, 0.25),
        darken(shoe.primary_color_hex, 0.2),
      ]
    : [];

  const thumbSrcs = [
    shoe?.image_url,
    ...relatedShoes.slice(0, 3).map((s) => s.image_url),
  ].filter(Boolean);

  const displaySrc = thumbSrcs[activeThumb] || shoe?.image_url;

  const handleSave = () => {
    setSaved(true);
    onSave?.(shoe);
  };

  const handleBuy = () => {
    onBuy?.(shoe);
    if (shoe?.product_url) window.open(shoe.product_url, "_blank");
  };

  const isOpen = Boolean(shoe);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── BACKDROP SCRIM (dims the 3D grid) ── */}
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 90,
              background: "rgba(240,240,240,0.45)",
              backdropFilter: "blur(3px)",
              WebkitBackdropFilter: "blur(3px)",
              cursor: "pointer",
            }}
          />

          {/* ── PANEL ── */}
          <motion.div
            key="panel"
            ref={panelRef}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={panelSpring}
            style={{
              position: "fixed",
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 100,
              background: "rgba(248,248,248,0.78)",
              backdropFilter: "blur(60px) saturate(180%)",
              WebkitBackdropFilter: "blur(60px) saturate(180%)",
              borderTop: "1px solid rgba(255,255,255,0.55)",
              borderLeft: "1px solid rgba(255,255,255,0.3)",
              borderRight: "1px solid rgba(255,255,255,0.3)",
              borderRadius: "28px 28px 0 0",
              boxShadow:
                "0 -8px 48px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.7)",
              maxHeight: "88vh",
              overflow: "hidden",
            }}
          >
            {/* Drag handle */}
            <div
              style={{
                width: "36px",
                height: "4px",
                background: "rgba(0,0,0,0.14)",
                borderRadius: "2px",
                margin: "14px auto 0",
              }}
            />

            {/* Close button */}
            <motion.button
              onClick={onClose}
              whileHover={{ opacity: 1, scale: 1.08 }}
              initial={{ opacity: 0.55 }}
              style={{
                position: "absolute",
                top: "20px",
                right: "22px",
                width: "32px",
                height: "32px",
                background: "rgba(255,255,255,0.6)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(0,0,0,0.1)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 10,
                animation: "breathe 3.14s ease-in-out infinite",
              }}
            >
              <style>{`
                @keyframes breathe {
                  0%, 100% { transform: scale(1); }
                  50% { transform: scale(1.015); }
                }
              `}</style>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="rgba(0,0,0,0.7)"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </motion.button>

            {/* ── INNER GRID ── */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 0,
                height: "calc(88vh - 22px)",
                maxHeight: "640px",
              }}
            >
              {/* ─ LEFT: VISUAL ─ */}
              <div
                style={{
                  padding: "28px 24px 28px 36px",
                  display: "flex",
                  flexDirection: "column",
                  borderRight: "1px solid rgba(0,0,0,0.06)",
                }}
              >
                {/* Shoe image stage */}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      maxWidth: "320px",
                    }}
                  >
                    {/* Drop shadow */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "-8px",
                        left: "10%",
                        right: "10%",
                        height: "40px",
                        background:
                          "radial-gradient(ellipse at center, rgba(0,0,0,0.11) 0%, transparent 72%)",
                        filter: "blur(6px)",
                        pointerEvents: "none",
                      }}
                    />
                    <HoloShimmer active={true} />
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={displaySrc}
                        src={displaySrc}
                        alt={shoe?.title}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.04 }}
                        transition={{ duration: 0.22 }}
                        style={{
                          width: "100%",
                          aspectRatio: "4/3",
                          objectFit: "contain",
                          display: "block",
                          animation: "float 4.5s ease-in-out infinite",
                        }}
                      />
                    </AnimatePresence>
                    <style>{`
                      @keyframes float {
                        0%, 100% { transform: translateY(0) rotate(-1.2deg); }
                        50% { transform: translateY(-10px) rotate(1deg); }
                      }
                    `}</style>
                  </div>
                </div>

                {/* Thumbnail strip */}
                {thumbSrcs.length > 1 && (
                  <div style={{ marginBottom: "16px" }}>
                    <SectionLabel>Other Colorways</SectionLabel>
                    <div style={{ display: "flex", gap: "8px" }}>
                      {thumbSrcs.map((src, i) => (
                        <Thumb
                          key={src + i}
                          src={src}
                          selected={activeThumb === i}
                          onClick={() => setActiveThumb(i)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Color swatches */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "18px",
                  }}
                >
                  <SectionLabel>CW</SectionLabel>
                  {swatches.map((hex, i) => (
                    <Swatch
                      key={hex + i}
                      hex={hex}
                      active={activeSwatch === i}
                      onClick={() => setActiveSwatch(i)}
                    />
                  ))}
                </div>

                {/* Size picker */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "10px",
                    }}
                  >
                    <SectionLabel>Select Size (US)</SectionLabel>
                    <span
                      style={{
                        fontSize: "9px",
                        color: "#bbb",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                      }}
                    >
                      Size Guide
                    </span>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(7, 1fr)",
                      gap: "5px",
                    }}
                  >
                    {US_SIZES.map((sz) => (
                      <SizeButton
                        key={sz}
                        size={sz}
                        selected={selectedSize === sz}
                        unavailable={unavailSet.has(sz)}
                        onClick={() =>
                          !unavailSet.has(sz) &&
                          setSelectedSize(sz === selectedSize ? null : sz)
                        }
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* ─ RIGHT: INFO ─ */}
              <div
                style={{
                  padding: "32px 36px 28px 30px",
                  display: "flex",
                  flexDirection: "column",
                  overflowY: "auto",
                  scrollbarWidth: "none",
                }}
              >
                {/* Breadcrumb */}
                <div
                  style={{
                    fontSize: "9px",
                    fontWeight: "500",
                    letterSpacing: "0.18em",
                    color: "#bbb",
                    textTransform: "uppercase",
                    marginBottom: "12px",
                  }}
                >
                  {shoe?.brand}{" "}
                  <span style={{ color: "#555" }}>
                    /{" "}
                    {shoe?.primary_color?.replace("_", " ") || "Sneaker"}
                  </span>
                </div>

                {/* Title */}
                <h1
                  style={{
                    fontFamily:
                      "'Helvetica Neue', Helvetica, Arial, sans-serif",
                    fontSize: "clamp(16px, 2vw, 22px)",
                    fontWeight: "700",
                    letterSpacing: "-0.01em",
                    color: "#000",
                    lineHeight: "1.2",
                    marginBottom: "8px",
                  }}
                >
                  {shoe?.title}
                </h1>

                {/* Rating */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "16px",
                  }}
                >
                  <StarRating rating={4.7} />
                  <span
                    style={{
                      fontSize: "11px",
                      color: "#bbb",
                    }}
                  >
                    4.7 (1,284 reviews)
                  </span>
                </div>

                {/* Price row */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginBottom: "20px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "28px",
                      fontWeight: "700",
                      letterSpacing: "-0.02em",
                      color: "#000",
                    }}
                  >
                    {shoe?.price || "Make Offer"}
                  </span>
                  <span
                    style={{
                      fontSize: "13px",
                      color: "#bbb",
                      textDecoration: "line-through",
                    }}
                  >
                    $110
                  </span>
                  <PriceTag priceStr={shoe?.price} />
                </div>

                {/* Market stats row */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: "1px",
                    background: "rgba(0,0,0,0.07)",
                    borderRadius: "12px",
                    overflow: "hidden",
                    marginBottom: "20px",
                  }}
                >
                  <StatCell value={market?.lastSale} label="Last Sale" />
                  <StatCell value={market?.high12m} label="12M High" />
                  <StatCell value={market?.resellIdx} label="Resell Idx" />
                </div>

                {/* Asks / Bids */}
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    marginBottom: "18px",
                  }}
                >
                  {[
                    { label: "Asks", val: market?.asks },
                    { label: "Bids", val: market?.bids },
                  ].map(({ label, val }) => (
                    <div
                      key={label}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "9px",
                          color: "#bbb",
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                        }}
                      >
                        {label}
                      </span>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: "600",
                          color: label === "Asks" ? "#c0392b" : "#27ae60",
                        }}
                      >
                        {val}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Description */}
                <p
                  style={{
                    fontSize: "12.5px",
                    lineHeight: "1.75",
                    color: "#555",
                    marginBottom: "18px",
                    flex: 1,
                  }}
                >
                  {shoe ? generateDesc(shoe) : ""}
                </p>

                {/* Tags */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "6px",
                    marginBottom: "22px",
                  }}
                >
                  {shoe
                    ? buildTags(shoe).map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: "10px",
                            fontWeight: "500",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            border: "1px solid rgba(0,0,0,0.12)",
                            color: "#666",
                            padding: "4px 10px",
                            borderRadius: "20px",
                            background: "rgba(255,255,255,0.4)",
                            backdropFilter: "blur(8px)",
                            WebkitBackdropFilter: "blur(8px)",
                          }}
                        >
                          {tag}
                        </span>
                      ))
                    : null}
                </div>

                {/* CTAs */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <CtaButton
                    primary
                    onClick={handleBuy}
                    icon={
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="white"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      >
                        <path d="M7 17L17 7M7 7h10v10" />
                      </svg>
                    }
                  >
                    {selectedSize
                      ? `Buy Now — US ${selectedSize}`
                      : "Select Size to Buy"}
                  </CtaButton>

                  <CtaButton
                    onClick={handleSave}
                    icon={
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill={saved ? "#333" : "none"}
                        stroke="#333"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    }
                  >
                    {saved ? "Saved to Collection" : "Save to Collection"}
                  </CtaButton>
                </div>

                <LiveIndicator />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── COLOR HELPERS ────────────────────────────────────────────────────────────
function lighten(hex, amount) {
  try {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, ((n >> 16) & 0xff) + Math.round(255 * amount));
    const g = Math.min(255, ((n >> 8) & 0xff) + Math.round(255 * amount));
    const b = Math.min(255, (n & 0xff) + Math.round(255 * amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
  } catch {
    return hex;
  }
}

function darken(hex, amount) {
  try {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, ((n >> 16) & 0xff) - Math.round(255 * amount));
    const g = Math.max(0, ((n >> 8) & 0xff) - Math.round(255 * amount));
    const b = Math.max(0, (n & 0xff) - Math.round(255 * amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
  } catch {
    return hex;
  }
}