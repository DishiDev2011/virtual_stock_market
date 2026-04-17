import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  getAllStocks,
  getPortfolio,
  getTransactions,
  getMe,
  buyStock,
  sellStock,
  searchStocks,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} from "../services/api";
import { THEMES } from "../themes";
import ThemeSwitcher from "../components/ThemeSwitcher";

// ── Pastel colour palette ────────────────────────────────────────────────────
const COLORS = {
  bg: "#F7F8FC",
  white: "#FFFFFF",
  primary: "#6C63FF",
  primaryLight: "#EEF0FF",
  green: "#34C78A",
  greenLight: "#E6FAF3",
  red: "#FF6B8A",
  redLight: "#FFF0F3",
  amber: "#FFB347",
  amberLight: "#FFF8ED",
  blue: "#5DADE2",
  blueLight: "#EBF5FB",
  purple: "#C39BD3",
  purpleLight: "#F5EEF8",
  text: "#1A1D2E",
  textSoft: "#6B7280",
  border: "#E8EAF0",
  shadow: "0 2px 16px rgba(108,99,255,0.08)",
  shadowHover: "0 8px 32px rgba(108,99,255,0.16)",
};

// Per-stock price history — keeps last 20 data points
const priceHistory = {};

// ── Tiny SVG sparkline chart ─────────────────────────────────────────────────
function Sparkline({ data, color, width = 120, height = 40 }) {
  if (!data || data.length < 2)
    return (
      <svg width={width} height={height}>
        <line
          x1="0"
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke={color}
          strokeWidth="1.5"
          strokeDasharray="4 2"
          opacity="0.4"
        />
      </svg>
    );
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    })
    .join(" ");
  const areaBottom = `${width},${height} 0,${height}`;
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient
          id={`grad-${color.replace("#", "")}`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`${pts} ${areaBottom}`}
        fill={`url(#grad-${color.replace("#", "")})`}
      />
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Last point dot */}
      {(() => {
        const last = pts.split(" ").pop().split(",");
        return <circle cx={last[0]} cy={last[1]} r="3" fill={color} />;
      })()}
    </svg>
  );
}

// ── Modal overlay ────────────────────────────────────────────────────────────
function Modal({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div style={mStyles.overlay} onClick={onClose}>
      <div style={mStyles.box} onClick={(e) => e.stopPropagation()}>
        <button style={mStyles.close} onClick={onClose}>
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}
const mStyles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(26,29,46,0.45)",
    backdropFilter: "blur(4px)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  box: {
    background: "#fff",
    borderRadius: 20,
    padding: 32,
    width: "100%",
    maxWidth: 460,
    position: "relative",
    boxShadow: "0 24px 64px rgba(108,99,255,0.18)",
    maxHeight: "90vh",
    overflowY: "auto",
  },
  close: {
    position: "absolute",
    top: 16,
    right: 16,
    background: "none",
    border: "none",
    fontSize: 18,
    cursor: "pointer",
    color: "#6B7280",
    lineHeight: 1,
  },
};

// ── Profit Alert popup ───────────────────────────────────────────────────────
function ProfitAlert({ alerts, onDismiss, onSell }) {
  if (!alerts.length) return null;
  const a = alerts[0];
  return (
    <div style={alertStyles.wrap}>
      <div style={alertStyles.pulse} />
      <div style={alertStyles.icon}>📈</div>
      <div style={{ flex: 1 }}>
        <div style={alertStyles.title}>Profit Opportunity!</div>
        <div style={alertStyles.body}>
          <strong>{a.symbol}</strong> is up{" "}
          <strong style={{ color: COLORS.green }}>+{a.gainPct}%</strong> from
          your avg buy price.
          <br />
          Current: ₹{a.current} | Avg: ₹{a.avg}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
        <button style={alertStyles.sellBtn} onClick={() => onSell(a)}>
          Sell Now
        </button>
        <button
          style={alertStyles.dismissBtn}
          onClick={() => onDismiss(a.symbol)}
        >
          Later
        </button>
      </div>
    </div>
  );
}
const alertStyles = {
  wrap: {
    position: "fixed",
    bottom: 24,
    right: 24,
    zIndex: 999,
    background: "#fff",
    borderRadius: 16,
    padding: "16px 20px",
    boxShadow: "0 8px 40px rgba(52,199,138,0.25)",
    border: `2px solid ${COLORS.green}`,
    display: "flex",
    alignItems: "center",
    gap: 16,
    maxWidth: 460,
    animation: "slideUp 0.4s ease",
  },
  pulse: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 12,
    height: 12,
    borderRadius: "50%",
    background: COLORS.green,
    boxShadow: `0 0 0 4px ${COLORS.greenLight}`,
  },
  icon: { fontSize: 28, flexShrink: 0 },
  title: { fontWeight: 700, fontSize: 14, color: COLORS.text, marginBottom: 2 },
  body: { fontSize: 13, color: COLORS.textSoft, lineHeight: 1.5 },
  sellBtn: {
    padding: "7px 14px",
    background: COLORS.green,
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 13,
  },
  dismissBtn: {
    padding: "7px 14px",
    background: COLORS.bg,
    color: COLORS.textSoft,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 13,
  },
};

// ── Stock detail chart popup ─────────────────────────────────────────────────
function StockDetailChart({ stock, history, onClose }) {
  if (!stock) return null;
  const data = history[stock.id] || [parseFloat(stock.price)];
  const first = data[0];
  const last = data[data.length - 1];
  const change = (((last - first) / first) * 100).toFixed(2);
  const isUp = last >= first;
  const color = isUp ? COLORS.green : COLORS.red;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const W = 380,
    H = 140;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * W;
      const y = H - ((v - min) / range) * (H - 16) - 8;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: isUp ? COLORS.greenLight : COLORS.redLight,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
          }}
        >
          {isUp ? "📈" : "📉"}
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 20, color: COLORS.text }}>
            {stock.symbol}
          </div>
          <div style={{ fontSize: 13, color: COLORS.textSoft }}>
            {stock.name}
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.text }}>
            ₹{parseFloat(stock.price).toFixed(2)}
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color }}>
            {isUp ? "▲" : "▼"} {change}%
          </div>
        </div>
      </div>
      <svg
        width={W}
        height={H}
        style={{ width: "100%", borderRadius: 12, background: COLORS.bg }}
      >
        <defs>
          <linearGradient id="detailGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`${pts} ${W},${H} 0,${H}`} fill="url(#detailGrad)" />
        <polyline
          points={pts}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 8,
          fontSize: 12,
          color: COLORS.textSoft,
        }}
      >
        <span>Low: ₹{min.toFixed(2)}</span>
        <span>{data.length} price points (live)</span>
        <span>High: ₹{max.toFixed(2)}</span>
      </div>
    </div>
  );
}

// ── Portfolio donut chart ────────────────────────────────────────────────────
function DonutChart({ portfolio }) {
  if (!portfolio.length) return null;
  const total = portfolio.reduce(
    (s, p) => s + parseFloat(p.current_value || 0),
    0,
  );
  if (total === 0) return null;

  const PASTEL = [
    "#6C63FF",
    "#34C78A",
    "#FF6B8A",
    "#FFB347",
    "#5DADE2",
    "#C39BD3",
    "#76D7C4",
    "#F1948A",
  ];
  let cumulative = 0;
  const slices = portfolio.map((p, i) => {
    const pct = parseFloat(p.current_value) / total;
    const start = cumulative;
    cumulative += pct;
    return { ...p, pct, start, color: PASTEL[i % PASTEL.length] };
  });

  const size = 160,
    cx = 80,
    cy = 80,
    r = 60,
    inner = 38;
  const arc = (start, end, radius) => {
    const s = start * 2 * Math.PI - Math.PI / 2;
    const e = end * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + radius * Math.cos(s);
    const y1 = cy + radius * Math.sin(s);
    const x2 = cx + radius * Math.cos(e);
    const y2 = cy + radius * Math.sin(e);
    const large = end - start > 0.5 ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 20,
        flexWrap: "wrap",
      }}
    >
      <svg width={size} height={size} style={{ flexShrink: 0 }}>
        {slices.map((s, i) => (
          <path
            key={i}
            d={`${arc(s.start, s.start + s.pct, r)} L ${cx + inner * Math.cos((s.start + s.pct / 2) * 2 * Math.PI - Math.PI / 2)} ${cy + inner * Math.sin((s.start + s.pct / 2) * 2 * Math.PI - Math.PI / 2)} ${arc(s.start + s.pct, s.start, inner).replace("M", "L")} Z`}
            fill={s.color}
            opacity="0.9"
          />
        ))}
        <circle cx={cx} cy={cy} r={inner} fill="#fff" />
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          fontSize="10"
          fill={COLORS.textSoft}
        >
          Total
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill={COLORS.text}
        >
          ₹{(total / 1000).toFixed(0)}K
        </text>
      </svg>
      <div
        style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}
      >
        {slices.map((s, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 12,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: s.color,
                flexShrink: 0,
              }}
            />
            <span style={{ color: COLORS.text, fontWeight: 600 }}>
              {s.symbol}
            </span>
            <span style={{ color: COLORS.textSoft, marginLeft: "auto" }}>
              {(s.pct * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ════════════════════════════════════════════════════════════════════════════
export default function Dashboard({
  user: initialUser,
  onLogout,
  onShowSchema,
  theme = "light",
  onThemeChange,
}) {
  const [user, setUser] = useState(initialUser);
  const [stocks, setStocks] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [activeTab, setActiveTab] = useState("stocks");
  const [buyForm, setBuyForm] = useState({ stock_id: "", quantity: "" });
  const [sellForm, setSellForm] = useState({ stock_id: "", quantity: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [profitAlerts, setProfitAlerts] = useState([]);
  const [dismissedAlerts, setDismissedAlerts] = useState(new Set());
  const [historyState, setHistoryState] = useState({});

  // ── Get theme colors ──────────────────────────────────────────────────────
  const themeObj = THEMES[theme] || THEMES.light;
  const COLORS = {
    bg: themeObj.bg,
    white: themeObj.surface,
    primary: themeObj.primary,
    primaryLight: themeObj.primaryLight,
    green: themeObj.green,
    greenLight: themeObj.greenLight,
    red: themeObj.red,
    redLight: themeObj.redLight,
    amber: themeObj.amber,
    amberLight: themeObj.amberLight,
    blue: themeObj.blue,
    blueLight: themeObj.blueLight,
    purple: themeObj.purple,
    purpleLight: themeObj.purpleLight,
    text: themeObj.text,
    textSoft: themeObj.textSoft,
    textMuted: themeObj.textMuted,
    border: themeObj.border,
    shadow: themeObj.shadow,
    shadowHover: themeObj.shadowHover,
    surface: themeObj.surface,
    surfaceAlt: themeObj.surfaceAlt,
    headerBg: themeObj.headerBg,
    headerBorder: themeObj.headerBorder,
    inputBorder: themeObj.inputBorder,
    inputBg: themeObj.inputBg,
    btnGreen: themeObj.btnGreen,
  };
  const loadAll = useCallback(async () => {
    try {
      const [sR, pR, tR, uR, wR] = await Promise.all([
        getAllStocks(),
        getPortfolio(),
        getTransactions(),
        getMe(),
        getWatchlist(),
      ]);
      setStocks(sR.data);
      setPortfolio(pR.data);
      setTransactions(tR.data);
      setUser(uR.data);
      setWatchlist(wR.data);
      // Seed history
      sR.data.forEach((s) => {
        if (!priceHistory[s.id]) priceHistory[s.id] = [parseFloat(s.price)];
      });
      setHistoryState({ ...priceHistory });
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ── Live price refresh every 10s ──────────────────────────────────────────
  useEffect(() => {
    const iv = setInterval(async () => {
      try {
        const [sR, uR, pR] = await Promise.all([
          getAllStocks(),
          getMe(),
          getPortfolio(),
        ]);
        sR.data.forEach((s) => {
          if (!priceHistory[s.id]) priceHistory[s.id] = [];
          priceHistory[s.id].push(parseFloat(s.price));
          if (priceHistory[s.id].length > 20) priceHistory[s.id].shift();
        });
        setStocks(sR.data);
        setUser(uR.data);
        setPortfolio(pR.data);
        setHistoryState({ ...priceHistory });
      } catch (e) {}
    }, 10000);
    return () => clearInterval(iv);
  }, []);

  // ── Profit alerts: trigger when gain > 3% ────────────────────────────────
  useEffect(() => {
    if (!portfolio.length || !stocks.length) return;
    const newAlerts = [];
    portfolio.forEach((p) => {
      const stock = stocks.find((s) => s.symbol === p.symbol);
      if (!stock) return;
      const gainPct =
        ((parseFloat(p.current_price) - parseFloat(p.avg_price)) /
          parseFloat(p.avg_price)) *
        100;
      if (gainPct >= 3 && !dismissedAlerts.has(p.symbol)) {
        newAlerts.push({
          symbol: p.symbol,
          gainPct: gainPct.toFixed(2),
          current: parseFloat(p.current_price).toFixed(2),
          avg: parseFloat(p.avg_price).toFixed(2),
          stock_id: stock.id,
          quantity: p.quantity,
        });
      }
    });
    setProfitAlerts(newAlerts);
  }, [portfolio, stocks, dismissedAlerts]);

  // ── Search debounce ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setIsSearching(true);
      try {
        const r = await searchStocks(searchQuery);
        setSearchResults(r.data);
      } catch (e) {
      } finally {
        setIsSearching(false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // ── Computed totals ───────────────────────────────────────────────────────
  const totalPortfolioValue = portfolio.reduce(
    (s, p) => s + parseFloat(p.current_value || 0),
    0,
  );
  const totalProfitLoss = portfolio.reduce(
    (s, p) => s + parseFloat(p.profit_loss || 0),
    0,
  );
  const totalWorth = parseFloat(user.balance) + totalPortfolioValue;
  const fmt = (v) =>
    parseFloat(v).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // ── Validation ────────────────────────────────────────────────────────────
  const validateBuy = () => {
    if (!buyForm.stock_id) return "Select a stock";
    if (!buyForm.quantity || buyForm.quantity <= 0)
      return "Quantity must be ≥ 1";
    if (!Number.isInteger(Number(buyForm.quantity)))
      return "Whole numbers only";
    const stock = stocks.find((s) => s.id === parseInt(buyForm.stock_id));
    if (stock && stock.price * buyForm.quantity > parseFloat(user.balance))
      return `Need ₹${fmt(stock.price * buyForm.quantity)} — you have ₹${fmt(user.balance)}`;
    return null;
  };
  const validateSell = () => {
    if (!sellForm.stock_id) return "Select a stock";
    if (!sellForm.quantity || sellForm.quantity <= 0)
      return "Quantity must be ≥ 1";
    if (!Number.isInteger(Number(sellForm.quantity)))
      return "Whole numbers only";
    const holding = portfolio.find((p) => {
      const s = stocks.find((st) => st.symbol === p.symbol);
      return s && s.id === parseInt(sellForm.stock_id);
    });
    if (holding && parseInt(sellForm.quantity) > holding.quantity)
      return `You only own ${holding.quantity} shares`;
    return null;
  };

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleBuy = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const ve = validateBuy();
    if (ve) {
      setError(ve);
      return;
    }
    try {
      const r = await buyStock({
        stock_id: parseInt(buyForm.stock_id),
        quantity: parseInt(buyForm.quantity),
      });
      setMessage(r.data.message);
      setBuyForm({ stock_id: "", quantity: "" });
      setShowBuyModal(false);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.error || "Buy failed");
    }
  };
  const handleSell = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const ve = validateSell();
    if (ve) {
      setError(ve);
      return;
    }
    try {
      const r = await sellStock({
        stock_id: parseInt(sellForm.stock_id),
        quantity: parseInt(sellForm.quantity),
      });
      setMessage(r.data.message);
      setSellForm({ stock_id: "", quantity: "" });
      setShowSellModal(false);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.error || "Sell failed");
    }
  };
  const handleAlertSell = (alert) => {
    setSellForm({
      stock_id: String(alert.stock_id),
      quantity: String(alert.quantity),
    });
    setShowSellModal(true);
    setDismissedAlerts((prev) => new Set([...prev, alert.symbol]));
  };

  const isInWatchlist = (id) => watchlist.some((w) => w.stock_id === id);
  const displayedStocks = searchQuery.trim() ? searchResults : stocks;

  // ── Buy estimated cost ────────────────────────────────────────────────────
  const buyCost = (() => {
    if (!buyForm.stock_id || !buyForm.quantity) return null;
    const s = stocks.find((st) => st.id === parseInt(buyForm.stock_id));
    return s ? s.price * buyForm.quantity : null;
  })();
  const sellReturn = (() => {
    if (!sellForm.stock_id || !sellForm.quantity) return null;
    const s = stocks.find((st) => st.id === parseInt(sellForm.stock_id));
    return s ? s.price * sellForm.quantity : null;
  })();

  return (
    <div style={S.page}>
      {/* ── Global keyframes ── */}
      <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
                * { box-sizing: border-box; }
                body { background: ${COLORS.bg}; font-family: 'DM Sans', sans-serif; }
                @keyframes slideUp { from { transform: translateY(20px); opacity:0; } to { transform:translateY(0); opacity:1; } }
                @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
                @keyframes pulse   { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
                .tab-btn:hover { background: ${COLORS.primaryLight} !important; color: ${COLORS.primary} !important; }
                .stock-row:hover { background: #FAFBFF !important; cursor:pointer; }
                .action-btn:hover { opacity:0.85; transform:translateY(-1px); }
                .card-hover:hover { box-shadow: ${COLORS.shadowHover} !important; transform:translateY(-2px); }
            `}</style>

      {/* ── PROFIT ALERT ── */}
      <ProfitAlert
        alerts={profitAlerts}
        onDismiss={(sym) =>
          setDismissedAlerts((prev) => new Set([...prev, sym]))
        }
        onSell={handleAlertSell}
      />

      {/* ── HEADER ── */}
      <header style={S.header}>
        <div style={S.logo}>
          <span style={S.logoIcon}>📈</span>
          <span style={S.logoText}>StockSim</span>
        </div>
        <div style={S.headerRight}>
          <div style={S.userPill}>
            <div style={S.avatar}>{user.name[0].toUpperCase()}</div>
            <div>
              <div
                style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}
              >
                {user.name}
              </div>
              <div style={{ fontSize: 11, color: COLORS.textSoft }}>
                Virtual Trader
              </div>
            </div>
          </div>
          <div style={S.balancePill}>
            <span style={{ fontSize: 11, color: COLORS.textSoft }}>
              Balance
            </span>
            <span
              style={{
                fontSize: 15,
                fontWeight: 800,
                color: COLORS.green,
                fontFamily: "JetBrains Mono",
              }}
            >
              ₹{fmt(user.balance)}
            </span>
          </div>
          {onThemeChange && (
            <ThemeSwitcher currentTheme={theme} onThemeChange={onThemeChange} />
          )}
          <button
            style={{ ...S.logoutBtn, color: "#6C63FF", borderColor: "#6C63FF" }}
            onClick={onShowSchema}
          >
            🗄️ DB Schema
          </button>
          <button style={S.logoutBtn} onClick={onLogout}>
            Sign Out
          </button>
        </div>
      </header>

      <div style={S.body}>
        {/* ── SUMMARY CARDS ── */}
        <div style={S.cardRow}>
          {[
            {
              label: "Cash Balance",
              value: `₹${fmt(user.balance)}`,
              icon: "💵",
              color: COLORS.blue,
              bg: COLORS.blueLight,
            },
            {
              label: "Portfolio Value",
              value: `₹${fmt(totalPortfolioValue)}`,
              icon: "💼",
              color: COLORS.purple,
              bg: COLORS.purpleLight,
            },
            {
              label: "Profit / Loss",
              value: `${totalProfitLoss >= 0 ? "+" : ""}₹${fmt(Math.abs(totalProfitLoss))}`,
              icon: totalProfitLoss >= 0 ? "📈" : "📉",
              color: totalProfitLoss >= 0 ? COLORS.green : COLORS.red,
              bg: totalProfitLoss >= 0 ? COLORS.greenLight : COLORS.redLight,
            },
            {
              label: "Total Net Worth",
              value: `₹${fmt(totalWorth)}`,
              icon: "🏦",
              color: COLORS.primary,
              bg: COLORS.primaryLight,
            },
          ].map((c, i) => (
            <div
              key={i}
              className="card-hover"
              style={{ ...S.card, transition: "all 0.2s" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div>
                  <div style={S.cardLabel}>{c.label}</div>
                  <div
                    style={{
                      ...S.cardValue,
                      color: c.color,
                      fontFamily: "JetBrains Mono",
                    }}
                  >
                    {c.value}
                  </div>
                </div>
                <div style={{ ...S.cardIcon, background: c.bg }}>{c.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── MESSAGES ── */}
        {message && <div style={S.successMsg}>✅ {message}</div>}
        {error && <div style={S.errorMsg}>❌ {error}</div>}

        {/* ── TABS ── */}
        <div style={S.tabBar}>
          {[
            { id: "stocks", label: "Markets", emoji: "📊" },
            { id: "portfolio", label: "Portfolio", emoji: "💼" },
            { id: "history", label: "History", emoji: "🕒" },
            {
              id: "watchlist",
              label: "Watchlist",
              emoji: "⭐",
              badge: watchlist.length,
            },
          ].map((t) => (
            <button
              key={t.id}
              className="tab-btn"
              style={{ ...S.tab, ...(activeTab === t.id ? S.tabActive : {}) }}
              onClick={() => {
                setActiveTab(t.id);
                setMessage("");
                setError("");
              }}
            >
              <span>{t.emoji}</span>
              <span>{t.label}</span>
              {t.badge > 0 && <span style={S.badge}>{t.badge}</span>}
            </button>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════
                    TAB: MARKETS (STOCKS)
                ══════════════════════════════════════════════════════ */}
        {activeTab === "stocks" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            {/* Search + action buttons */}
            <div
              style={{
                display: "flex",
                gap: 12,
                marginBottom: 20,
                flexWrap: "wrap",
              }}
            >
              <div style={S.searchWrap}>
                <span style={{ fontSize: 16 }}>🔍</span>
                <input
                  style={S.searchInput}
                  placeholder="Search by name or symbol..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button style={S.clearBtn} onClick={() => setSearchQuery("")}>
                    ✕
                  </button>
                )}
              </div>
              <button
                className="action-btn"
                style={{ ...S.greenBtn, transition: "all 0.15s" }}
                onClick={() => {
                  setShowBuyModal(true);
                  setError("");
                }}
              >
                + Buy Stock
              </button>
              <button
                className="action-btn"
                style={{ ...S.redBtn, transition: "all 0.15s" }}
                onClick={() => {
                  setShowSellModal(true);
                  setError("");
                }}
              >
                − Sell Stock
              </button>
            </div>

            <div
              style={{
                fontSize: 11,
                color: COLORS.textSoft,
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: COLORS.green,
                  display: "inline-block",
                  animation: "pulse 2s infinite",
                }}
              />
              Live prices • updates every 10s
            </div>

            {/* Stocks table */}
            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    {[
                      "Symbol",
                      "Company",
                      "Price",
                      "Change",
                      "Chart (Live)",
                      "Watchlist",
                    ].map((h) => (
                      <th key={h} style={S.th}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(isSearching ? [] : displayedStocks).map((s) => {
                    const hist = historyState[s.id] || [parseFloat(s.price)];
                    const first = hist[0];
                    const last = hist[hist.length - 1];
                    const chg = (((last - first) / first) * 100).toFixed(2);
                    const isUp = last >= first;
                    return (
                      <tr
                        key={s.id}
                        className="stock-row"
                        style={S.tr}
                        onClick={() => setSelectedStock(s)}
                      >
                        <td style={S.td}>
                          <span style={S.symbolPill}>{s.symbol}</span>
                        </td>
                        <td
                          style={{
                            ...S.td,
                            color: COLORS.textSoft,
                            fontSize: 13,
                          }}
                        >
                          {s.name}
                        </td>
                        <td
                          style={{
                            ...S.td,
                            fontFamily: "JetBrains Mono",
                            fontWeight: 700,
                          }}
                        >
                          ₹{parseFloat(s.price).toFixed(2)}
                        </td>
                        <td
                          style={{
                            ...S.td,
                            color: isUp ? COLORS.green : COLORS.red,
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          {isUp ? "▲" : "▼"} {Math.abs(chg)}%
                        </td>
                        <td style={S.td} onClick={(e) => e.stopPropagation()}>
                          <Sparkline
                            data={hist}
                            color={isUp ? COLORS.green : COLORS.red}
                          />
                        </td>
                        <td style={S.td} onClick={(e) => e.stopPropagation()}>
                          {isInWatchlist(s.id) ? (
                            <button
                              style={S.watchActive}
                              onClick={() =>
                                removeFromWatchlist({ stock_id: s.id }).then(
                                  loadAll,
                                )
                              }
                            >
                              ⭐ Watching
                            </button>
                          ) : (
                            <button
                              style={S.watchInactive}
                              onClick={() =>
                                addToWatchlist({ stock_id: s.id }).then(loadAll)
                              }
                            >
                              ☆ Watch
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {isSearching && (
                    <tr>
                      <td
                        colSpan="6"
                        style={{
                          padding: 20,
                          textAlign: "center",
                          color: COLORS.textSoft,
                        }}
                      >
                        Searching...
                      </td>
                    </tr>
                  )}
                  {!isSearching &&
                    displayedStocks.length === 0 &&
                    searchQuery && (
                      <tr>
                        <td
                          colSpan="6"
                          style={{
                            padding: 20,
                            textAlign: "center",
                            color: COLORS.textSoft,
                          }}
                        >
                          No results for "{searchQuery}"
                        </td>
                      </tr>
                    )}
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: 11, color: COLORS.textSoft, marginTop: 8 }}>
              Click any row to see full price chart
            </p>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
                    TAB: PORTFOLIO
                ══════════════════════════════════════════════════════ */}
        {activeTab === "portfolio" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div
              style={{
                display: "flex",
                gap: 24,
                marginBottom: 24,
                flexWrap: "wrap",
              }}
            >
              <div style={{ ...S.panel, flex: 1, minWidth: 240 }}>
                <div style={S.panelTitle}>Allocation</div>
                <DonutChart portfolio={portfolio} />
              </div>
              <div style={{ ...S.panel, flex: 2, minWidth: 300 }}>
                <div style={S.panelTitle}>Summary</div>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  {[
                    {
                      label: "Invested Value",
                      value: `₹${fmt(portfolio.reduce((s, p) => s + parseFloat(p.avg_price) * p.quantity, 0))}`,
                      color: COLORS.text,
                    },
                    {
                      label: "Current Value",
                      value: `₹${fmt(totalPortfolioValue)}`,
                      color: COLORS.blue,
                    },
                    {
                      label: "Total P&L",
                      value: `${totalProfitLoss >= 0 ? "+" : ""}₹${fmt(totalProfitLoss)}`,
                      color: totalProfitLoss >= 0 ? COLORS.green : COLORS.red,
                    },
                    {
                      label: "Holdings",
                      value: `${portfolio.length} stocks`,
                      color: COLORS.purple,
                    },
                  ].map((r, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "10px 0",
                        borderBottom: `1px solid ${COLORS.border}`,
                      }}
                    >
                      <span style={{ fontSize: 13, color: COLORS.textSoft }}>
                        {r.label}
                      </span>
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: r.color,
                          fontFamily: "JetBrains Mono",
                        }}
                      >
                        {r.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {portfolio.length === 0 ? (
              <div style={S.emptyState}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>💼</div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                  No holdings yet
                </div>
                <button
                  style={S.greenBtn}
                  onClick={() => setActiveTab("stocks")}
                >
                  Browse Markets →
                </button>
              </div>
            ) : (
              <div style={S.tableWrap}>
                <table style={S.table}>
                  <thead>
                    <tr>
                      {[
                        "Symbol",
                        "Company",
                        "Qty",
                        "Avg Buy",
                        "Current",
                        "Value",
                        "P&L",
                      ].map((h) => (
                        <th key={h} style={S.th}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.map((p) => {
                      const pl = parseFloat(p.profit_loss);
                      const isUp = pl >= 0;
                      return (
                        <tr key={p.symbol} style={S.tr}>
                          <td style={S.td}>
                            <span style={S.symbolPill}>{p.symbol}</span>
                          </td>
                          <td
                            style={{
                              ...S.td,
                              color: COLORS.textSoft,
                              fontSize: 13,
                            }}
                          >
                            {p.name}
                          </td>
                          <td style={{ ...S.td, fontFamily: "JetBrains Mono" }}>
                            {p.quantity}
                          </td>
                          <td
                            style={{
                              ...S.td,
                              fontFamily: "JetBrains Mono",
                              fontSize: 13,
                            }}
                          >
                            ₹{parseFloat(p.avg_price).toFixed(2)}
                          </td>
                          <td
                            style={{
                              ...S.td,
                              fontFamily: "JetBrains Mono",
                              fontSize: 13,
                            }}
                          >
                            ₹{parseFloat(p.current_price).toFixed(2)}
                          </td>
                          <td
                            style={{
                              ...S.td,
                              fontFamily: "JetBrains Mono",
                              fontWeight: 600,
                            }}
                          >
                            ₹{parseFloat(p.current_value).toFixed(2)}
                          </td>
                          <td style={S.td}>
                            <span
                              style={{
                                padding: "4px 10px",
                                borderRadius: 20,
                                fontSize: 12,
                                fontWeight: 700,
                                fontFamily: "JetBrains Mono",
                                background: isUp
                                  ? COLORS.greenLight
                                  : COLORS.redLight,
                                color: isUp ? COLORS.green : COLORS.red,
                              }}
                            >
                              {isUp ? "▲ +" : "▼ "}₹{Math.abs(pl).toFixed(2)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
                    TAB: HISTORY
                ══════════════════════════════════════════════════════ */}
        {activeTab === "history" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <h3 style={S.sectionTitle}>Transaction History</h3>
            {transactions.length === 0 ? (
              <div style={S.emptyState}>
                <div style={{ fontSize: 48 }}>🕒</div>
                <div>No transactions yet</div>
              </div>
            ) : (
              <div style={S.tableWrap}>
                <table style={S.table}>
                  <thead>
                    <tr>
                      {[
                        "Date & Time",
                        "Type",
                        "Symbol",
                        "Company",
                        "Qty",
                        "Price/Share",
                        "Total",
                      ].map((h) => (
                        <th key={h} style={S.th}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t) => (
                      <tr key={t.id} style={S.tr}>
                        <td
                          style={{
                            ...S.td,
                            fontSize: 12,
                            color: COLORS.textSoft,
                          }}
                        >
                          {new Date(t.created_at).toLocaleString("en-IN")}
                        </td>
                        <td style={S.td}>
                          <span
                            style={{
                              padding: "3px 10px",
                              borderRadius: 20,
                              fontSize: 11,
                              fontWeight: 700,
                              background:
                                t.type === "buy"
                                  ? COLORS.greenLight
                                  : COLORS.redLight,
                              color:
                                t.type === "buy" ? COLORS.green : COLORS.red,
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            {t.type === "buy" ? "▲ BUY" : "▼ SELL"}
                          </span>
                        </td>
                        <td style={S.td}>
                          <span style={S.symbolPill}>{t.symbol}</span>
                        </td>
                        <td
                          style={{
                            ...S.td,
                            color: COLORS.textSoft,
                            fontSize: 13,
                          }}
                        >
                          {t.name}
                        </td>
                        <td style={{ ...S.td, fontFamily: "JetBrains Mono" }}>
                          {t.quantity}
                        </td>
                        <td
                          style={{
                            ...S.td,
                            fontFamily: "JetBrains Mono",
                            fontSize: 13,
                          }}
                        >
                          ₹{parseFloat(t.price_per_share).toFixed(2)}
                        </td>
                        <td
                          style={{
                            ...S.td,
                            fontFamily: "JetBrains Mono",
                            fontWeight: 700,
                          }}
                        >
                          ₹{parseFloat(t.total_amount).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
                    TAB: WATCHLIST
                ══════════════════════════════════════════════════════ */}
        {activeTab === "watchlist" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <h3 style={S.sectionTitle}>My Watchlist</h3>
            {watchlist.length === 0 ? (
              <div style={S.emptyState}>
                <div style={{ fontSize: 48 }}>⭐</div>
                <div style={{ marginBottom: 12 }}>No stocks watched yet</div>
                <button
                  style={S.primaryBtn}
                  onClick={() => setActiveTab("stocks")}
                >
                  Browse Markets →
                </button>
              </div>
            ) : (
              <div style={S.tableWrap}>
                <table style={S.table}>
                  <thead>
                    <tr>
                      {[
                        "Symbol",
                        "Company",
                        "Current Price",
                        "Chart",
                        "Added On",
                        "Remove",
                      ].map((h) => (
                        <th key={h} style={S.th}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {watchlist.map((w) => {
                      const hist = historyState[w.stock_id] || [
                        parseFloat(w.price),
                      ];
                      const isUp = hist[hist.length - 1] >= hist[0];
                      return (
                        <tr key={w.id} style={S.tr}>
                          <td style={S.td}>
                            <span style={S.symbolPill}>{w.symbol}</span>
                          </td>
                          <td
                            style={{
                              ...S.td,
                              color: COLORS.textSoft,
                              fontSize: 13,
                            }}
                          >
                            {w.name}
                          </td>
                          <td
                            style={{
                              ...S.td,
                              fontFamily: "JetBrains Mono",
                              fontWeight: 700,
                            }}
                          >
                            ₹{parseFloat(w.price).toFixed(2)}
                          </td>
                          <td style={S.td}>
                            <Sparkline
                              data={hist}
                              color={isUp ? COLORS.green : COLORS.red}
                            />
                          </td>
                          <td
                            style={{
                              ...S.td,
                              fontSize: 12,
                              color: COLORS.textSoft,
                            }}
                          >
                            {new Date(w.added_at).toLocaleDateString("en-IN")}
                          </td>
                          <td style={S.td}>
                            <button
                              style={S.removeBtn}
                              onClick={() =>
                                removeFromWatchlist({
                                  stock_id: w.stock_id,
                                }).then(loadAll)
                              }
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ══ MODAL: Stock Detail Chart ══ */}
      <Modal show={!!selectedStock} onClose={() => setSelectedStock(null)}>
        <StockDetailChart
          stock={selectedStock}
          history={historyState}
          onClose={() => setSelectedStock(null)}
        />
      </Modal>

      {/* ══ MODAL: Buy ══ */}
      <Modal
        show={showBuyModal}
        onClose={() => {
          setShowBuyModal(false);
          setError("");
        }}
      >
        <h3 style={{ margin: "0 0 20px", color: COLORS.text }}>🟢 Buy Stock</h3>
        {error && <div style={S.errorMsg}>{error}</div>}
        <form onSubmit={handleBuy}>
          <label style={S.label}>Select Stock</label>
          <select
            style={S.modalInput}
            value={buyForm.stock_id}
            onChange={(e) =>
              setBuyForm({ ...buyForm, stock_id: e.target.value })
            }
          >
            <option value="">-- Choose a stock --</option>
            {stocks.map((s) => (
              <option key={s.id} value={s.id}>
                {s.symbol} — ₹{parseFloat(s.price).toFixed(2)}
              </option>
            ))}
          </select>
          <label style={S.label}>Quantity</label>
          <input
            style={S.modalInput}
            type="number"
            min="1"
            placeholder="e.g. 5"
            value={buyForm.quantity}
            onChange={(e) =>
              setBuyForm({ ...buyForm, quantity: e.target.value })
            }
          />
          {buyCost !== null && (
            <div style={S.costPreview}>
              Estimated cost:{" "}
              <strong style={{ fontFamily: "JetBrains Mono" }}>
                ₹{fmt(buyCost)}
              </strong>
            </div>
          )}
          <button
            style={{
              ...S.greenBtn,
              width: "100%",
              padding: "14px",
              marginTop: 8,
            }}
            type="submit"
          >
            Confirm Buy
          </button>
        </form>
      </Modal>

      {/* ══ MODAL: Sell ══ */}
      <Modal
        show={showSellModal}
        onClose={() => {
          setShowSellModal(false);
          setError("");
        }}
      >
        <h3 style={{ margin: "0 0 20px", color: COLORS.text }}>
          🔴 Sell Stock
        </h3>
        {error && <div style={S.errorMsg}>{error}</div>}
        <form onSubmit={handleSell}>
          <label style={S.label}>Select Stock to Sell</label>
          <select
            style={S.modalInput}
            value={sellForm.stock_id}
            onChange={(e) =>
              setSellForm({ ...sellForm, stock_id: e.target.value })
            }
          >
            <option value="">-- Choose from holdings --</option>
            {portfolio.map((p) => {
              const s = stocks.find((st) => st.symbol === p.symbol);
              return s ? (
                <option key={s.id} value={s.id}>
                  {p.symbol} — {p.quantity} shares @ ₹
                  {parseFloat(p.current_price).toFixed(2)}
                </option>
              ) : null;
            })}
          </select>
          <label style={S.label}>Quantity</label>
          <input
            style={S.modalInput}
            type="number"
            min="1"
            placeholder="e.g. 2"
            value={sellForm.quantity}
            onChange={(e) =>
              setSellForm({ ...sellForm, quantity: e.target.value })
            }
          />
          {sellReturn !== null && (
            <div
              style={{
                ...S.costPreview,
                background: COLORS.greenLight,
                color: COLORS.green,
              }}
            >
              You will receive:{" "}
              <strong style={{ fontFamily: "JetBrains Mono" }}>
                ₹{fmt(sellReturn)}
              </strong>
            </div>
          )}
          <button
            style={{
              ...S.redBtn,
              width: "100%",
              padding: "14px",
              marginTop: 8,
            }}
            type="submit"
          >
            Confirm Sell
          </button>
        </form>
      </Modal>
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────────────────────
// ── Styles – dynamically created from theme ────────────────────────────────
const S = {
  page: {
    minHeight: "100vh",
    background: COLORS.bg,
    fontFamily: "'DM Sans', sans-serif",
  },
  header: {
    background: COLORS.white,
    borderBottom: `1px solid ${COLORS.border}`,
    padding: "0 32px",
    height: 64,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
  },
  logo: { display: "flex", alignItems: "center", gap: 10 },
  logoIcon: { fontSize: 24 },
  logoText: {
    fontSize: 20,
    fontWeight: 800,
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  headerRight: { display: "flex", alignItems: "center", gap: 12 },
  userPill: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: COLORS.bg,
    padding: "6px 14px",
    borderRadius: 12,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.blue})`,
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: 14,
  },
  balancePill: {
    display: "flex",
    flexDirection: "column",
    background: COLORS.greenLight,
    padding: "6px 16px",
    borderRadius: 12,
  },
  logoutBtn: {
    padding: "8px 18px",
    background: "none",
    border: `1.5px solid ${COLORS.border}`,
    borderRadius: 10,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
    color: COLORS.textSoft,
  },

  body: { maxWidth: 1200, margin: "0 auto", padding: "28px 24px 60px" },

  cardRow: { display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" },
  card: {
    flex: 1,
    minWidth: 200,
    background: COLORS.white,
    borderRadius: 16,
    padding: "20px 24px",
    boxShadow: COLORS.shadow,
  },
  cardLabel: {
    fontSize: 11,
    color: COLORS.textSoft,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  cardValue: { fontSize: 22, fontWeight: 800 },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
  },

  tabBar: {
    display: "flex",
    gap: 6,
    marginBottom: 24,
    background: COLORS.white,
    padding: 6,
    borderRadius: 14,
    boxShadow: COLORS.shadow,
    width: "fit-content",
    flexWrap: "wrap",
  },
  tab: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "9px 18px",
    border: "none",
    background: "none",
    borderRadius: 10,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600,
    color: COLORS.textSoft,
    transition: "all 0.15s",
  },
  tabActive: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "9px 18px",
    border: "none",
    background: COLORS.primaryLight,
    borderRadius: 10,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 700,
    color: COLORS.primary,
    transition: "all 0.15s",
  },
  badge: {
    background: COLORS.amber,
    color: "#fff",
    borderRadius: 10,
    padding: "1px 7px",
    fontSize: 10,
    fontWeight: 800,
  },

  tableWrap: {
    background: COLORS.white,
    borderRadius: 16,
    boxShadow: COLORS.shadow,
    overflow: "hidden",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    background: COLORS.bg,
    fontSize: 11,
    fontWeight: 700,
    color: COLORS.textSoft,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    borderBottom: `1px solid ${COLORS.border}`,
  },
  tr: {
    borderBottom: `1px solid ${COLORS.border}`,
    transition: "background 0.15s",
  },
  td: { padding: "13px 16px", fontSize: 14, color: COLORS.text },

  symbolPill: {
    background: COLORS.primaryLight,
    color: COLORS.primary,
    padding: "3px 10px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 700,
    fontFamily: "JetBrains Mono",
  },

  searchWrap: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: COLORS.white,
    border: `1.5px solid ${COLORS.border}`,
    borderRadius: 12,
    padding: "0 14px",
    minWidth: 200,
  },
  searchInput: {
    flex: 1,
    border: "none",
    outline: "none",
    fontSize: 14,
    padding: "11px 0",
    background: "none",
    fontFamily: "'DM Sans', sans-serif",
  },
  clearBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: COLORS.textSoft,
    fontSize: 14,
  },

  greenBtn: {
    padding: "10px 20px",
    background: COLORS.green,
    color: "#fff",
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 14,
  },
  redBtn: {
    padding: "10px 20px",
    background: COLORS.red,
    color: "#fff",
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 14,
  },
  primaryBtn: {
    padding: "10px 20px",
    background: COLORS.primary,
    color: "#fff",
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 14,
  },

  watchActive: {
    padding: "4px 12px",
    background: COLORS.amberLight,
    color: COLORS.amber,
    border: `1px solid ${COLORS.amber}`,
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 600,
  },
  watchInactive: {
    padding: "4px 12px",
    background: COLORS.bg,
    color: COLORS.textSoft,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 12,
  },
  removeBtn: {
    padding: "4px 12px",
    background: COLORS.redLight,
    color: COLORS.red,
    border: `1px solid ${COLORS.red}`,
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 600,
  },

  panel: {
    background: COLORS.white,
    borderRadius: 16,
    padding: 20,
    boxShadow: COLORS.shadow,
  },
  panelTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: COLORS.textSoft,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: COLORS.text,
    marginBottom: 16,
    marginTop: 0,
  },

  label: {
    display: "block",
    marginBottom: 6,
    fontWeight: 600,
    fontSize: 13,
    color: COLORS.text,
  },
  modalInput: {
    width: "100%",
    padding: "11px 14px",
    marginBottom: 14,
    border: `1.5px solid ${COLORS.border}`,
    borderRadius: 10,
    fontSize: 14,
    outline: "none",
    fontFamily: "'DM Sans', sans-serif",
  },
  costPreview: {
    background: COLORS.amberLight,
    color: "#a05c00",
    padding: "10px 14px",
    borderRadius: 10,
    fontSize: 13,
    marginBottom: 8,
  },

  successMsg: {
    background: COLORS.greenLight,
    color: COLORS.green,
    padding: "12px 18px",
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 14,
    fontWeight: 600,
  },
  errorMsg: {
    background: COLORS.redLight,
    color: COLORS.red,
    padding: "12px 18px",
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 14,
    fontWeight: 600,
  },

  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
    color: COLORS.textSoft,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
};
