// ─── App Theme ────────────────────────────────────────────────────────────────
// Single source of truth for colors and font names.
// Import from here in every screen and component.

export const COLORS = {
  background: '#EDD99A',   // warm parchment — main screen background
  card:       '#E5CE88',   // slightly deeper beige for card surfaces
  ink:        '#2C1810',   // very dark brown — all text and borders
  inkLight:   '#5C3D2E',   // lighter brown for secondary text
  amber:      '#8B6914',   // golden brown — back button border
  green:      '#4A7A3D',   // muted green — finish / add buttons
  red:        '#B03A2E',   // muted red — removal state
  redCard:    '#F9E0DC',   // light red tint — card background in removal mode
};

export const FONTS = {
  regular: 'Kalam_400Regular',
  bold:    'Kalam_700Bold',
};
