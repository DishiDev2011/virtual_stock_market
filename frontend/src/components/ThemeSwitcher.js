import React, { useState, useRef, useEffect } from 'react';
import { THEMES } from '../themes';

// Mini preview swatch for each theme
function ThemeSwatch({ themeKey, theme, active, onClick }) {
  const isMinecraft   = themeKey === 'minecraft';
  const isHarryPotter = themeKey === 'harryPotter';

  return (
    <button
      onClick={() => onClick(themeKey)}
      style={{
        display:       'flex',
        alignItems:    'center',
        gap:           12,
        width:         '100%',
        padding:       '10px 14px',
        background:    active ? theme.primaryLight : 'transparent',
        border:        active ? `2px solid ${theme.primary}` : '2px solid transparent',
        borderRadius:  isMinecraft ? '0px' : '10px',
        cursor:        'pointer',
        textAlign:     'left',
        transition:    'all 0.15s',
        fontFamily:    theme.font,
      }}
    >
      {/* Mini colour preview */}
      <div style={{ display:'flex', gap:3, flexShrink:0 }}>
        {[theme.bg, theme.primary, theme.green, theme.red].map((c, i) => (
          <div key={i} style={{
            width:  12,
            height: 24,
            background: c,
            borderRadius: isMinecraft ? 0 : 3,
            border: `1px solid ${theme.border}`,
          }}/>
        ))}
      </div>
      <div style={{ flex:1 }}>
        <div style={{ fontSize: isMinecraft ? 8 : 13, fontWeight: 700, color: theme.text, fontFamily: theme.font }}>
          {theme.emoji} {theme.name}
        </div>
        <div style={{ fontSize: isMinecraft ? 7 : 11, color: theme.textSoft, marginTop: 2, fontFamily: 'DM Sans, sans-serif' }}>
          {themeKey === 'light'       && 'Clean white — default'}
          {themeKey === 'dark'        && 'Easy on the eyes'}
          {themeKey === 'minecraft'   && 'Pixel-perfect trading'}
          {themeKey === 'harryPotter' && 'Magical markets'}
          {themeKey === 'ocean'       && 'Deep blue calm'}
        </div>
      </div>
      {active && (
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: theme.primary, flexShrink: 0,
        }}/>
      )}
    </button>
  );
}

export default function ThemeSwitcher({ currentTheme, onThemeChange }) {
  const [open, setOpen] = useState(false);
  const panelRef        = useRef(null);
  const theme           = THEMES[currentTheme] || THEMES.light;
  const isMinecraft     = currentTheme === 'minecraft';

  // Close when clicking outside
  useEffect(() => {
    const handler = e => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={panelRef} style={{ position: 'relative' }}>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        title="Change theme"
        style={{
          display:        'flex',
          alignItems:     'center',
          gap:            8,
          padding:        '8px 14px',
          background:     open ? theme.primaryLight : theme.surfaceAlt,
          border:         `${isMinecraft ? '3px' : '1.5px'} solid ${open ? theme.primary : theme.border}`,
          borderRadius:   isMinecraft ? '0px' : '10px',
          cursor:         'pointer',
          fontFamily:     theme.font,
          fontSize:       isMinecraft ? 7 : 13,
          fontWeight:     600,
          color:          theme.text,
          transition:     'all 0.15s',
        }}
      >
        <span style={{ fontSize: 16 }}>{theme.emoji}</span>
        <span style={{ fontSize: isMinecraft ? 7 : 12 }}>{theme.name}</span>
        <span style={{
          fontSize: 10,
          transform: open ? 'rotate(180deg)' : 'rotate(0)',
          transition: 'transform 0.2s',
          display: 'inline-block',
        }}>▼</span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position:    'absolute',
          top:         'calc(100% + 8px)',
          right:       0,
          width:       260,
          background:  theme.surface,
          border:      `${isMinecraft ? '3px' : '1.5px'} solid ${theme.border}`,
          borderRadius: isMinecraft ? '0px' : '14px',
          boxShadow:   theme.shadow,
          padding:     8,
          zIndex:      500,
          animation:   'themeDrop 0.18s ease',
        }}>
          <style>{`
            @keyframes themeDrop {
              from { opacity: 0; transform: translateY(-6px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `}</style>
          <div style={{
            fontSize:    isMinecraft ? 7 : 11,
            fontWeight:  700,
            color:       theme.textMuted,
            textTransform: 'uppercase',
            letterSpacing: 1,
            padding:     '4px 8px 8px',
            fontFamily:  theme.font,
          }}>
            Choose Theme
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {Object.entries(THEMES).map(([key, t]) => (
              <ThemeSwatch
                key={key}
                themeKey={key}
                theme={t}
                active={currentTheme === key}
                onClick={key => { onThemeChange(key); setOpen(false); }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
