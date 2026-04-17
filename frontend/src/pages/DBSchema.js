import React, { useState } from 'react';

// ── Color palette ─────────────────────────────────────────────────────────────
const C = {
    bg:      '#F7F8FC',
    white:   '#FFFFFF',
    border:  '#E8EAF0',
    text:    '#1A1D2E',
    soft:    '#6B7280',

    // Table accent colors
    users:        { h: '#6C63FF', l: '#EEF0FF' },
    stocks:       { h: '#5DADE2', l: '#EBF5FB' },
    portfolio:    { h: '#34C78A', l: '#E6FAF3' },
    transactions: { h: '#FF6B8A', l: '#FFF0F3' },
    watchlist:    { h: '#FFB347', l: '#FFF8ED' },

    pk:  '#6C63FF',
    fk:  '#FF6B8A',
    col: '#1A1D2E',
};

// ── Table definitions ─────────────────────────────────────────────────────────
const TABLES = {
    users: {
        x: 40, y: 200,
        label: 'users',
        color: C.users,
        emoji: '👤',
        columns: [
            { name: 'id',         type: 'INT',          key: 'PK', note: 'AUTO_INCREMENT' },
            { name: 'name',       type: 'VARCHAR(100)',  key: '',   note: 'NOT NULL' },
            { name: 'email',      type: 'VARCHAR(150)',  key: 'UQ', note: 'UNIQUE' },
            { name: 'password',   type: 'VARCHAR(255)',  key: '',   note: 'bcrypt hashed' },
            { name: 'balance',    type: 'DECIMAL(15,2)', key: '',   note: 'DEFAULT 100000' },
            { name: 'created_at', type: 'TIMESTAMP',     key: '',   note: 'auto' },
        ],
    },
    stocks: {
        x: 420, y: 40,
        label: 'stocks',
        color: C.stocks,
        emoji: '📊',
        columns: [
            { name: 'id',         type: 'INT',          key: 'PK', note: 'AUTO_INCREMENT' },
            { name: 'symbol',     type: 'VARCHAR(20)',   key: 'UQ', note: 'e.g. TCS' },
            { name: 'name',       type: 'VARCHAR(100)',  key: '',   note: 'full name' },
            { name: 'price',      type: 'DECIMAL(10,2)', key: '',   note: 'live price' },
            { name: 'updated_at', type: 'TIMESTAMP',     key: '',   note: 'ON UPDATE' },
        ],
    },
    portfolio: {
        x: 420, y: 310,
        label: 'portfolio',
        color: C.portfolio,
        emoji: '💼',
        columns: [
            { name: 'id',         type: 'INT',          key: 'PK', note: 'AUTO_INCREMENT' },
            { name: 'user_id',    type: 'INT',          key: 'FK', note: '→ users.id' },
            { name: 'stock_id',   type: 'INT',          key: 'FK', note: '→ stocks.id' },
            { name: 'quantity',   type: 'INT',          key: '',   note: 'CHECK ≥ 0' },
            { name: 'avg_price',  type: 'DECIMAL(10,2)', key: '',   note: 'weighted avg' },
            { name: 'updated_at', type: 'TIMESTAMP',     key: '',   note: 'ON UPDATE' },
        ],
    },
    transactions: {
        x: 800, y: 200,
        label: 'transactions',
        color: C.transactions,
        emoji: '💳',
        columns: [
            { name: 'id',              type: 'INT',          key: 'PK', note: 'AUTO_INCREMENT' },
            { name: 'user_id',         type: 'INT',          key: 'FK', note: '→ users.id' },
            { name: 'stock_id',        type: 'INT',          key: 'FK', note: '→ stocks.id' },
            { name: 'type',            type: "ENUM",         key: '',   note: "'buy' | 'sell'" },
            { name: 'quantity',        type: 'INT',          key: '',   note: 'CHECK > 0' },
            { name: 'price_per_share', type: 'DECIMAL(10,2)', key: '',   note: 'at trade time' },
            { name: 'total_amount',    type: 'DECIMAL(15,2)', key: '',   note: 'qty × price' },
            { name: 'created_at',      type: 'TIMESTAMP',     key: '',   note: 'auto' },
        ],
    },
    watchlist: {
        x: 420, y: 570,
        label: 'watchlist',
        color: C.watchlist,
        emoji: '⭐',
        columns: [
            { name: 'id',       type: 'INT',      key: 'PK', note: 'AUTO_INCREMENT' },
            { name: 'user_id',  type: 'INT',      key: 'FK', note: '→ users.id' },
            { name: 'stock_id', type: 'INT',      key: 'FK', note: '→ stocks.id' },
            { name: 'added_at', type: 'TIMESTAMP', key: '',   note: 'auto' },
        ],
    },
};

const COL_W   = 240;
const ROW_H   = 28;
const HEAD_H  = 44;

function tableHeight(t) { return HEAD_H + t.columns.length * ROW_H + 12; }

// ── Connection point helpers ──────────────────────────────────────────────────
function rightEdge(t) {
    return { x: t.x + COL_W, y: t.y + HEAD_H / 2 };
}
function leftEdge(t) {
    return { x: t.x, y: t.y + HEAD_H / 2 };
}
function topEdge(t) {
    return { x: t.x + COL_W / 2, y: t.y };
}
function bottomEdge(t) {
    return { x: t.x + COL_W / 2, y: t.y + tableHeight(t) };
}

// row-level connector for FK columns
function fkRowY(t, colName) {
    const idx = t.columns.findIndex(c => c.name === colName);
    return t.y + HEAD_H + idx * ROW_H + ROW_H / 2;
}

// ── Arrow path ────────────────────────────────────────────────────────────────
function Arrow({ x1, y1, x2, y2, color = '#6C63FF', dashed = false }) {
    const mx = (x1 + x2) / 2;
    const d  = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
    return (
        <g>
            <path d={d} fill="none" stroke={color} strokeWidth="1.8"
                strokeDasharray={dashed ? '5 3' : undefined} opacity="0.7"/>
            {/* Arrow head */}
            <polygon
                points={`${x2},${y2} ${x2-7},${y2-4} ${x2-7},${y2+4}`}
                fill={color} opacity="0.85"/>
            {/* Source dot */}
            <circle cx={x1} cy={y1} r="3.5" fill={color} opacity="0.6"/>
        </g>
    );
}

// ── Table box ─────────────────────────────────────────────────────────────────
function TableBox({ t, name, highlighted, onClick }) {
    const h = tableHeight(t);
    return (
        <g style={{ cursor: 'pointer' }} onClick={() => onClick(name)}>
            {/* Shadow */}
            <rect x={t.x+3} y={t.y+3} width={COL_W} height={h} rx="12" fill="rgba(0,0,0,0.07)"/>
            {/* Body */}
            <rect x={t.x} y={t.y} width={COL_W} height={h} rx="12"
                fill={highlighted ? t.color.l : '#fff'}
                stroke={highlighted ? t.color.h : '#E8EAF0'}
                strokeWidth={highlighted ? 2 : 1}/>
            {/* Header */}
            <rect x={t.x} y={t.y} width={COL_W} height={HEAD_H} rx="12" fill={t.color.h}/>
            <rect x={t.x} y={t.y + HEAD_H - 12} width={COL_W} height={12} fill={t.color.h}/>
            {/* Header text */}
            <text x={t.x + 36} y={t.y + 27} fontSize="14" fontWeight="800" fill="#fff"
                fontFamily="DM Sans, sans-serif">{t.label}</text>
            <text x={t.x + 14} y={t.y + 27} fontSize="16" fontFamily="sans-serif">{t.emoji}</text>

            {/* Columns */}
            {t.columns.map((col, i) => {
                const cy = t.y + HEAD_H + i * ROW_H;
                const isLast = i === t.columns.length - 1;
                return (
                    <g key={col.name}>
                        {!isLast && <line x1={t.x+8} y1={cy+ROW_H} x2={t.x+COL_W-8} y2={cy+ROW_H}
                            stroke="#F0F1F5" strokeWidth="1"/>}

                        {/* Key badge */}
                        {col.key && (
                            <rect x={t.x + 8} y={cy + 6} width={22} height={16} rx="4"
                                fill={col.key === 'PK' ? '#EEF0FF' : col.key === 'FK' ? '#FFF0F3' : '#FFF8ED'}/>
                        )}
                        {col.key && (
                            <text x={t.x + 19} y={cy + 17} fontSize="8" fontWeight="800" textAnchor="middle"
                                fill={col.key === 'PK' ? C.pk : col.key === 'FK' ? C.fk : C.watchlist.h}
                                fontFamily="JetBrains Mono, monospace">{col.key}</text>
                        )}

                        {/* Column name */}
                        <text x={t.x + 36} y={cy + 17} fontSize="11.5" fontWeight={col.key ? '700' : '500'}
                            fill={col.key === 'FK' ? C.fk : col.key === 'PK' ? C.pk : '#1A1D2E'}
                            fontFamily="JetBrains Mono, monospace">{col.name}</text>

                        {/* Type */}
                        <text x={t.x + COL_W - 8} y={cy + 17} fontSize="9.5" textAnchor="end"
                            fill="#9CA3AF" fontFamily="JetBrains Mono, monospace">{col.type}</text>
                    </g>
                );
            })}
        </g>
    );
}

// ── Concept legend ────────────────────────────────────────────────────────────
const CONCEPTS = [
    { term:'Primary Key (PK)',  color:C.pk,           desc:'Uniquely identifies every row. AUTO_INCREMENT means MySQL assigns it automatically.' },
    { term:'Foreign Key (FK)',  color:C.fk,           desc:'Links to a PK in another table. Enforces referential integrity — you cannot reference a row that does not exist.' },
    { term:'ON DELETE CASCADE', color:'#FF6B8A',      desc:'If a parent row is deleted, all child rows referencing it are automatically deleted too.' },
    { term:'UNIQUE Constraint', color:'#FFB347',      desc:'No two rows can have the same value in this column. Used on email and stock symbol.' },
    { term:'CHECK Constraint',  color:'#34C78A',      desc:'A condition every row must satisfy. quantity >= 0 means a negative stock count is impossible.' },
    { term:'ENUM Type',         color:'#5DADE2',      desc:"Restricts a column to a fixed set of values. type ENUM('buy','sell') — nothing else is allowed." },
    { term:'Trigger',           color:'#C39BD3',      desc:'Code that fires AUTOMATICALLY after an INSERT. Handles balance updates and portfolio changes without extra app code.' },
    { term:'Stored Procedure',  color:'#6C63FF',      desc:'A named, reusable SQL block. GetUserPortfolio(userId) runs a complex JOIN and returns computed profit/loss.' },
];

// ─────────────────────────────────────────────────────────────────────────────
export default function DBSchema({ onBack }) {
    const [highlighted, setHighlighted] = useState(null);
    const [activeTab, setActiveTab]     = useState('diagram');

    const T = TABLES;
    const toggle = name => setHighlighted(h => h === name ? null : name);

    // FK arrows — from FK column in child → PK in parent
    const arrows = [
        // portfolio.user_id → users.id
        { x1: T.portfolio.x,           y1: fkRowY(T.portfolio,'user_id'),
          x2: T.users.x + COL_W,       y2: fkRowY(T.users,'id'),       color: C.pk },
        // portfolio.stock_id → stocks.id
        { x1: T.portfolio.x + COL_W,   y1: fkRowY(T.portfolio,'stock_id'),
          x2: T.stocks.x,              y2: fkRowY(T.stocks,'id'),       color: C.fk },
        // transactions.user_id → users.id
        { x1: T.transactions.x,        y1: fkRowY(T.transactions,'user_id'),
          x2: T.users.x + COL_W,       y2: fkRowY(T.users,'id') + 8,   color: C.pk },
        // transactions.stock_id → stocks.id
        { x1: T.transactions.x,        y1: fkRowY(T.transactions,'stock_id'),
          x2: T.stocks.x + COL_W,      y2: fkRowY(T.stocks,'id') + 8,  color: C.fk },
        // watchlist.user_id → users.id
        { x1: T.watchlist.x,           y1: fkRowY(T.watchlist,'user_id'),
          x2: T.users.x + COL_W,       y2: fkRowY(T.users,'id') + 16,  color: C.pk },
        // watchlist.stock_id → stocks.id
        { x1: T.watchlist.x + COL_W,   y1: fkRowY(T.watchlist,'stock_id'),
          x2: T.stocks.x,              y2: fkRowY(T.stocks,'id') + 16,  color: C.fk },
    ];

    return (
        <div style={DS.page}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
                * { box-sizing: border-box; }
            `}</style>

            {/* Header */}
            <div style={DS.header}>
                <div>
                    <h1 style={DS.title}>🗄️ Database Schema Explorer</h1>
                    <p style={DS.subtitle}>Visual map of all tables, relationships, and DBMS concepts</p>
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    {onBack && <button onClick={onBack} style={{ padding:'9px 18px', border:'1px solid #E8EAF0', background:'#fff', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:600, color:'#6B7280' }}>← Back to Dashboard</button>}
                    {['diagram','concepts'].map(tab => (
                        <button key={tab} style={{ ...DS.tabBtn, ...(activeTab===tab?DS.tabActive:{}) }}
                            onClick={() => setActiveTab(tab)}>
                            {tab === 'diagram' ? '🗺️ ER Diagram' : '📚 DBMS Concepts'}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── TAB: DIAGRAM ── */}
            {activeTab === 'diagram' && (
                <div>
                    {/* Legend */}
                    <div style={DS.legend}>
                        {[
                            { label:'Primary Key', bg:'#EEF0FF', color:C.pk  },
                            { label:'Foreign Key',  bg:'#FFF0F3', color:C.fk  },
                            { label:'Unique',       bg:'#FFF8ED', color:C.watchlist.h },
                            { label:'→ FK to PK arrow', bg:'none', color:C.pk, border:true },
                        ].map((l,i) => (
                            <div key={i} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color:C.soft }}>
                                {l.border
                                    ? <svg width="28" height="12"><line x1="0" y1="6" x2="20" y2="6" stroke={l.color} strokeWidth="2"/><polygon points="20,6 14,3 14,9" fill={l.color}/></svg>
                                    : <span style={{ padding:'1px 7px', borderRadius:4, background:l.bg, color:l.color, fontFamily:'JetBrains Mono', fontWeight:800, fontSize:10 }}>
                                        {l.label.slice(0,2).toUpperCase()}
                                      </span>
                                }
                                <span>{l.label}</span>
                            </div>
                        ))}
                        <div style={{ marginLeft:'auto', fontSize:12, color:C.soft }}>
                            💡 Click a table to highlight it
                        </div>
                    </div>

                    {/* Table colours key */}
                    <div style={{ display:'flex', gap:10, padding:'0 24px 16px', flexWrap:'wrap' }}>
                        {Object.entries(TABLES).map(([name, t]) => (
                            <div key={name} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, cursor:'pointer',
                                padding:'4px 12px', borderRadius:20,
                                background: highlighted===name ? t.color.l : '#fff',
                                border: `1.5px solid ${highlighted===name ? t.color.h : C.border}`,
                            }} onClick={() => toggle(name)}>
                                <span>{t.emoji}</span>
                                <span style={{ fontWeight:700, color: highlighted===name ? t.color.h : C.soft }}>{name}</span>
                            </div>
                        ))}
                    </div>

                    {/* SVG Diagram */}
                    <div style={{ overflowX:'auto', padding:'0 24px 32px' }}>
                        <svg width="1120" height="840" style={{ fontFamily:"'DM Sans', sans-serif", display:'block' }}>
                            <defs>
                                <filter id="dropshadow">
                                    <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#6C63FF" floodOpacity="0.1"/>
                                </filter>
                            </defs>

                            {/* Background grid */}
                            <defs>
                                <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E8EAF0" strokeWidth="0.5"/>
                                </pattern>
                            </defs>
                            <rect width="1120" height="840" fill="url(#grid)"/>

                            {/* Relationship arrows */}
                            {arrows.map((a, i) => (
                                <Arrow key={i} {...a}/>
                            ))}

                            {/* Table boxes */}
                            {Object.entries(TABLES).map(([name, t]) => (
                                <TableBox key={name} name={name} t={t}
                                    highlighted={highlighted === name}
                                    onClick={toggle}/>
                            ))}

                            {/* Relationship labels */}
                            <text x="210" y="270" fontSize="10" fill={C.soft} fontFamily="DM Sans">1</text>
                            <text x="400" y="355" fontSize="10" fill={C.soft} fontFamily="DM Sans">N</text>
                            <text x="680" y="80"  fontSize="10" fill={C.soft} fontFamily="DM Sans">N</text>
                            <text x="420" y="80"  fontSize="10" fill={C.soft} fontFamily="DM Sans">1</text>

                            {/* Trigger annotation */}
                            <g>
                                <rect x="790" y="590" width="200" height="70" rx="10"
                                    fill="#F5EEF8" stroke="#C39BD3" strokeWidth="1.5" strokeDasharray="5 3"/>
                                <text x="800" y="610" fontSize="11" fontWeight="700" fill="#7D3C98" fontFamily="DM Sans">⚡ Triggers</text>
                                <text x="800" y="628" fontSize="10" fill="#6B7280" fontFamily="DM Sans">after_buy_transaction</text>
                                <text x="800" y="644" fontSize="10" fill="#6B7280" fontFamily="DM Sans">after_sell_transaction</text>
                                <text x="800" y="655" fontSize="9" fill="#9CA3AF" fontFamily="DM Sans">fire on INSERT into transactions</text>
                            </g>

                            {/* Stored Procedure annotation */}
                            <g>
                                <rect x="40" y="560" width="200" height="60" rx="10"
                                    fill="#EEF0FF" stroke="#6C63FF" strokeWidth="1.5" strokeDasharray="5 3"/>
                                <text x="50" y="582" fontSize="11" fontWeight="700" fill="#6C63FF" fontFamily="DM Sans">📦 Stored Procedure</text>
                                <text x="50" y="600" fontSize="10" fill="#6B7280" fontFamily="DM Sans">GetUserPortfolio(userId)</text>
                                <text x="50" y="614" fontSize="9" fill="#9CA3AF" fontFamily="DM Sans">JOINs portfolio + stocks</text>
                            </g>
                        </svg>
                    </div>

                    {/* Relationship breakdown */}
                    <div style={{ padding:'0 24px 32px' }}>
                        <h3 style={{ fontSize:15, fontWeight:800, color:C.text, marginBottom:12 }}>Relationships Explained</h3>
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px,1fr))', gap:12 }}>
                            {[
                                { from:'users', to:'portfolio',    type:'1 → N', desc:'One user can own multiple stocks (one portfolio row per stock).' },
                                { from:'stocks', to:'portfolio',   type:'1 → N', desc:'One stock can appear in many users\' portfolios.' },
                                { from:'users', to:'transactions', type:'1 → N', desc:'One user can make many trades over time.' },
                                { from:'stocks', to:'transactions',type:'1 → N', desc:'One stock can appear in many transactions.' },
                                { from:'users', to:'watchlist',    type:'1 → N', desc:'One user can watch multiple stocks.' },
                                { from:'stocks', to:'watchlist',   type:'1 → N', desc:'One stock can be watched by many users.' },
                            ].map((r,i) => (
                                <div key={i} style={{ background:C.white, borderRadius:12, padding:'14px 16px',
                                    border:`1px solid ${C.border}`, boxShadow:'0 1px 4px rgba(0,0,0,0.04)' }}>
                                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                                        <span style={{ fontSize:11, fontWeight:800, fontFamily:'JetBrains Mono',
                                            background:C.users.l, color:C.users.h, padding:'2px 8px', borderRadius:6 }}>
                                            {r.from}
                                        </span>
                                        <span style={{ fontSize:12, color:C.soft }}>{r.type}</span>
                                        <span style={{ fontSize:11, fontWeight:800, fontFamily:'JetBrains Mono',
                                            background:C.transactions.l, color:C.transactions.h, padding:'2px 8px', borderRadius:6 }}>
                                            {r.to}
                                        </span>
                                    </div>
                                    <p style={{ fontSize:12, color:C.soft, margin:0, lineHeight:1.6 }}>{r.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB: CONCEPTS ── */}
            {activeTab === 'concepts' && (
                <div style={{ padding:'24px', display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px,1fr))', gap:16 }}>
                    {CONCEPTS.map((c, i) => (
                        <div key={i} style={{ background:C.white, borderRadius:16, padding:'20px 24px',
                            border:`1px solid ${C.border}`, boxShadow:'0 2px 12px rgba(0,0,0,0.04)',
                            borderLeft:`4px solid ${c.color}` }}>
                            <div style={{ fontSize:15, fontWeight:800, color:c.color, marginBottom:8 }}>{c.term}</div>
                            <p style={{ fontSize:13, color:C.soft, margin:0, lineHeight:1.7 }}>{c.desc}</p>
                            {/* Find relevant SQL snippet */}
                            {c.term === 'Primary Key (PK)' && (
                                <pre style={DS.code}>id INT AUTO_INCREMENT PRIMARY KEY</pre>
                            )}
                            {c.term === 'Foreign Key (FK)' && (
                                <pre style={DS.code}>FOREIGN KEY (user_id){'\n'}  REFERENCES users(id){'\n'}  ON DELETE CASCADE</pre>
                            )}
                            {c.term === 'UNIQUE Constraint' && (
                                <pre style={DS.code}>email VARCHAR(150) UNIQUE{'\n'}UNIQUE KEY (user_id, stock_id)</pre>
                            )}
                            {c.term === 'CHECK Constraint' && (
                                <pre style={DS.code}>CONSTRAINT chk_qty{'\n'}  CHECK (quantity {'>='} 0)</pre>
                            )}
                            {c.term === 'ENUM Type' && (
                                <pre style={DS.code}>type ENUM('buy','sell'){'\n'}     NOT NULL</pre>
                            )}
                            {c.term === 'Trigger' && (
                                <pre style={DS.code}>CREATE TRIGGER after_buy{'\n'}AFTER INSERT ON transactions{'\n'}FOR EACH ROW BEGIN ... END</pre>
                            )}
                            {c.term === 'Stored Procedure' && (
                                <pre style={DS.code}>CALL GetUserPortfolio(1);{'\n'}-- returns portfolio + P&L</pre>
                            )}
                            {c.term === 'ON DELETE CASCADE' && (
                                <pre style={DS.code}>DELETE FROM users WHERE id=5;{'\n'}-- auto-deletes all their{'\n'}-- portfolio + transactions</pre>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const DS = {
    page:     { minHeight:'100vh', background:'#F7F8FC', fontFamily:"'DM Sans', sans-serif" },
    header:   { background:'#fff', borderBottom:'1px solid #E8EAF0', padding:'20px 24px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16, boxShadow:'0 1px 8px rgba(0,0,0,0.06)' },
    title:    { margin:0, fontSize:22, fontWeight:800, color:'#1A1D2E' },
    subtitle: { margin:'4px 0 0', fontSize:13, color:'#6B7280' },
    tabBtn:   { padding:'9px 18px', border:'1px solid #E8EAF0', background:'#fff', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:600, color:'#6B7280' },
    tabActive:{ padding:'9px 18px', border:'1.5px solid #6C63FF', background:'#EEF0FF', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:700, color:'#6C63FF' },
    legend:   { display:'flex', gap:20, alignItems:'center', padding:'14px 24px', background:'#fff', borderBottom:'1px solid #E8EAF0', flexWrap:'wrap' },
    code:     { background:'#F7F8FC', border:'1px solid #E8EAF0', borderRadius:8, padding:'10px 12px', fontSize:11, fontFamily:'JetBrains Mono, monospace', color:'#1A1D2E', marginTop:10, overflowX:'auto', lineHeight:1.7 },
};
