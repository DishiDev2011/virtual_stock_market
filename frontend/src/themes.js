// themes.js — All theme definitions for StockSim
// Import this in any component that needs theme-aware styling

export const THEMES = {

  // ── LIGHT (default) ──────────────────────────────────────────────────────
  light: {
    name: 'Light',
    emoji: '☀️',
    font: "'DM Sans', sans-serif",
    monoFont: "'JetBrains Mono', monospace",
    borderRadius: '14px',
    headerHeight: '64px',

    bg:           '#F7F8FC',
    surface:      '#FFFFFF',
    surfaceAlt:   '#F0F2F9',
    border:       '#E8EAF0',
    text:         '#1A1D2E',
    textSoft:     '#6B7280',
    textMuted:    '#9CA3AF',

    primary:      '#6C63FF',
    primaryLight: '#EEF0FF',
    primaryText:  '#4338CA',

    green:        '#34C78A',
    greenLight:   '#E6FAF3',
    greenText:    '#065F46',

    red:          '#FF6B8A',
    redLight:     '#FFF0F3',
    redText:      '#9B1C1C',

    amber:        '#FFB347',
    amberLight:   '#FFF8ED',
    amberText:    '#92400E',

    blue:         '#5DADE2',
    blueLight:    '#EBF5FB',

    purple:       '#C39BD3',
    purpleLight:  '#F5EEF8',

    shadow:       '0 2px 16px rgba(108,99,255,0.08)',
    shadowHover:  '0 8px 32px rgba(108,99,255,0.16)',

    headerBg:     '#FFFFFF',
    headerBorder: '#E8EAF0',
    tabBarBg:     '#FFFFFF',
    badgeBg:      '#FFB347',
    badgeText:    '#FFFFFF',

    btnPrimary:   '#6C63FF',
    btnPrimaryText:'#FFFFFF',
    btnGreen:     '#34C78A',
    btnRed:       '#FF6B8A',

    symbolPillBg: '#EEF0FF',
    symbolPillText:'#6C63FF',

    cardBorder1:  '#6C63FF',
    cardBorder2:  '#C39BD3',
    cardBorder3PL:'#34C78A',
    cardBorder3NL:'#FF6B8A',
    cardBorder4:  '#6C63FF',

    inputBorder:  '#E8EAF0',
    inputBg:      '#FFFFFF',
    inputFocus:   '#6C63FF',

    alertBorder:  '#34C78A',
    alertBg:      '#FFFFFF',
    alertShadow:  '0 8px 40px rgba(52,199,138,0.25)',
  },

  // ── DARK ─────────────────────────────────────────────────────────────────
  dark: {
    name: 'Dark',
    emoji: '🌙',
    font: "'DM Sans', sans-serif",
    monoFont: "'JetBrains Mono', monospace",
    borderRadius: '14px',
    headerHeight: '64px',

    bg:           '#0F1117',
    surface:      '#1A1D2E',
    surfaceAlt:   '#232636',
    border:       '#2D3148',
    text:         '#E8EAFF',
    textSoft:     '#8B90B8',
    textMuted:    '#555A7A',

    primary:      '#7C73FF',
    primaryLight: '#1E1B4B',
    primaryText:  '#A5A0FF',

    green:        '#2ECC8A',
    greenLight:   '#0D2E21',
    greenText:    '#4EEAAA',

    red:          '#FF7096',
    redLight:     '#2D0F1A',
    redText:      '#FF9EB8',

    amber:        '#FFC060',
    amberLight:   '#2D1F05',
    amberText:    '#FFD990',

    blue:         '#60B8E8',
    blueLight:    '#0C2036',

    purple:       '#C8A0DC',
    purpleLight:  '#1E1230',

    shadow:       '0 2px 24px rgba(0,0,0,0.4)',
    shadowHover:  '0 8px 40px rgba(0,0,0,0.6)',

    headerBg:     '#1A1D2E',
    headerBorder: '#2D3148',
    tabBarBg:     '#1A1D2E',
    badgeBg:      '#FFC060',
    badgeText:    '#1A1200',

    btnPrimary:   '#7C73FF',
    btnPrimaryText:'#FFFFFF',
    btnGreen:     '#2ECC8A',
    btnRed:       '#FF7096',

    symbolPillBg: '#1E1B4B',
    symbolPillText:'#A5A0FF',

    cardBorder1:  '#7C73FF',
    cardBorder2:  '#C8A0DC',
    cardBorder3PL:'#2ECC8A',
    cardBorder3NL:'#FF7096',
    cardBorder4:  '#7C73FF',

    inputBorder:  '#2D3148',
    inputBg:      '#232636',
    inputFocus:   '#7C73FF',

    alertBorder:  '#2ECC8A',
    alertBg:      '#1A1D2E',
    alertShadow:  '0 8px 40px rgba(46,204,138,0.2)',
  },

  // ── MINECRAFT ────────────────────────────────────────────────────────────
  minecraft: {
    name: 'Minecraft',
    emoji: '⛏️',
    font: "'Press Start 2P', 'Courier New', monospace",
    monoFont: "'Press Start 2P', 'Courier New', monospace",
    borderRadius: '0px',
    headerHeight: '68px',

    bg:           '#C6C6C6',
    surface:      '#DBDBDB',
    surfaceAlt:   '#C6C6C6',
    border:       '#555555',
    text:         '#1A1A1A',
    textSoft:     '#444444',
    textMuted:    '#777777',

    primary:      '#5B8731',
    primaryLight: '#8DB360',
    primaryText:  '#1A3A00',

    green:        '#5B8731',
    greenLight:   '#8DB360',
    greenText:    '#1A3A00',

    red:          '#B02E26',
    redLight:     '#D4756D',
    redText:      '#4A0A00',

    amber:        '#C77B3A',
    amberLight:   '#E8A060',
    amberText:    '#4A2400',

    blue:         '#3A5FA3',
    blueLight:    '#6A8FD3',

    purple:       '#7B52A3',
    purpleLight:  '#AB82D3',

    shadow:       '4px 4px 0px #555555',
    shadowHover:  '6px 6px 0px #333333',

    headerBg:     '#555555',
    headerBorder: '#333333',
    tabBarBg:     '#DBDBDB',
    badgeBg:      '#B02E26',
    badgeText:    '#FFFFFF',

    btnPrimary:   '#5B8731',
    btnPrimaryText:'#FFFFFF',
    btnGreen:     '#5B8731',
    btnRed:       '#B02E26',

    symbolPillBg: '#8DB360',
    symbolPillText:'#1A3A00',

    cardBorder1:  '#5B8731',
    cardBorder2:  '#7B52A3',
    cardBorder3PL:'#5B8731',
    cardBorder3NL:'#B02E26',
    cardBorder4:  '#C77B3A',

    inputBorder:  '#555555',
    inputBg:      '#FFFFFF',
    inputFocus:   '#5B8731',

    alertBorder:  '#5B8731',
    alertBg:      '#DBDBDB',
    alertShadow:  '4px 4px 0px #333333',

    // Minecraft extras
    extras: {
      headerText: '#FFFFFF',
      tableHeadBg: '#555555',
      tableHeadText: '#FFFFFF',
      pixelBorder: '3px solid #555555',
      innerBorder: '2px solid #FFFFFF',
      grassTop: '#5B8731',
      dirt: '#8B5E3C',
      stone: '#888888',
      diamond: '#5BCBDB',
    }
  },

  // ── HARRY POTTER ─────────────────────────────────────────────────────────
  harryPotter: {
    name: 'Harry Potter',
    emoji: '🧙',
    font: "'Cinzel', 'Georgia', serif",
    monoFont: "'Courier New', monospace",
    borderRadius: '4px',
    headerHeight: '70px',

    bg:           '#F9F4EC',
    surface:      '#FDF8F0',
    surfaceAlt:   '#F0E8D4',
    border:       '#C4A862',
    text:         '#2C1810',
    textSoft:     '#6B4C2A',
    textMuted:    '#9B7A50',

    primary:      '#7B1A1A',
    primaryLight: '#F5E6D3',
    primaryText:  '#4A0000',

    green:        '#1A4A1A',
    greenLight:   '#D4E8D4',
    greenText:    '#0A2A0A',

    red:          '#8B0000',
    redLight:     '#F5D4D4',
    redText:      '#4A0000',

    amber:        '#C4A832',
    amberLight:   '#FFF8D4',
    amberText:    '#5A4400',

    blue:         '#1A2A6B',
    blueLight:    '#D4D8F5',

    purple:       '#4A1A6B',
    purpleLight:  '#E8D4F5',

    shadow:       '0 4px 20px rgba(44,24,16,0.2)',
    shadowHover:  '0 8px 32px rgba(44,24,16,0.35)',

    headerBg:     '#2C1810',
    headerBorder: '#C4A862',
    tabBarBg:     '#FDF8F0',
    badgeBg:      '#C4A832',
    badgeText:    '#2C1810',

    btnPrimary:   '#7B1A1A',
    btnPrimaryText:'#F9F4EC',
    btnGreen:     '#1A4A1A',
    btnRed:       '#8B0000',

    symbolPillBg: '#F5E6D3',
    symbolPillText:'#7B1A1A',

    cardBorder1:  '#7B1A1A',
    cardBorder2:  '#4A1A6B',
    cardBorder3PL:'#1A4A1A',
    cardBorder3NL:'#8B0000',
    cardBorder4:  '#C4A832',

    inputBorder:  '#C4A862',
    inputBg:      '#FDF8F0',
    inputFocus:   '#7B1A1A',

    alertBorder:  '#C4A832',
    alertBg:      '#FDF8F0',
    alertShadow:  '0 8px 40px rgba(196,168,50,0.3)',

    extras: {
      headerText: '#F9F4EC',
      headerAccent: '#C4A832',
      scrollPattern: true,
      houseColors: {
        gryffindor: { primary: '#7B1A1A', secondary: '#C4A832' },
        slytherin:  { primary: '#1A4A1A', secondary: '#C0C0C0' },
        ravenclaw:  { primary: '#1A2A6B', secondary: '#C4A832' },
        hufflepuff: { primary: '#C4A832', secondary: '#2C1810' },
      },
    }
  },

  // ── OCEAN ─────────────────────────────────────────────────────────────────
  ocean: {
    name: 'Ocean',
    emoji: '🌊',
    font: "'DM Sans', sans-serif",
    monoFont: "'JetBrains Mono', monospace",
    borderRadius: '16px',

    bg:           '#EAF6FB',
    surface:      '#FFFFFF',
    surfaceAlt:   '#D6EEF8',
    border:       '#A8D8EA',
    text:         '#0A2540',
    textSoft:     '#2E6B8A',
    textMuted:    '#7AACBE',

    primary:      '#0077B6',
    primaryLight: '#CAE6F6',
    primaryText:  '#003D5B',

    green:        '#00B4A0',
    greenLight:   '#CCEEE9',
    greenText:    '#005A50',

    red:          '#E05C5C',
    redLight:     '#FDEAEA',
    redText:      '#7A1010',

    amber:        '#F4A261',
    amberLight:   '#FEF0E3',
    amberText:    '#7A4010',

    blue:         '#0096C7',
    blueLight:    '#CAE9F5',

    purple:       '#7B6CF6',
    purpleLight:  '#EDEBFF',

    shadow:       '0 2px 20px rgba(0,119,182,0.10)',
    shadowHover:  '0 8px 32px rgba(0,119,182,0.20)',

    headerBg:     '#0077B6',
    headerBorder: '#005A8A',
    tabBarBg:     '#FFFFFF',
    badgeBg:      '#F4A261',
    badgeText:    '#FFFFFF',

    btnPrimary:   '#0077B6',
    btnPrimaryText:'#FFFFFF',
    btnGreen:     '#00B4A0',
    btnRed:       '#E05C5C',

    symbolPillBg: '#CAE6F6',
    symbolPillText:'#0077B6',

    cardBorder1:  '#0077B6',
    cardBorder2:  '#7B6CF6',
    cardBorder3PL:'#00B4A0',
    cardBorder3NL:'#E05C5C',
    cardBorder4:  '#0096C7',

    inputBorder:  '#A8D8EA',
    inputBg:      '#FFFFFF',
    inputFocus:   '#0077B6',

    alertBorder:  '#00B4A0',
    alertBg:      '#FFFFFF',
    alertShadow:  '0 8px 40px rgba(0,180,160,0.25)',
  },
};

export const THEME_NAMES = Object.keys(THEMES);

export function getTheme(name) {
  return THEMES[name] || THEMES.light;
}
