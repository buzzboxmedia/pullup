// Pull Up brand palette. Keep it small — a teenager will iterate on this.
const brand = '#FF4D6D'; // Pull Up coral/pink accent
const down = '#22C55E'; // "I'm Down" green
const nextTime = '#94A3B8'; // "Next Time" muted slate

export const Brand = { brand, down, nextTime };

export default {
  light: {
    text: '#11181C',
    muted: '#687076',
    background: '#fff',
    card: '#F4F5F7',
    border: '#E6E8EB',
    tint: brand,
    tabIconDefault: '#9BA1A6',
    tabIconSelected: brand,
  },
  dark: {
    text: '#ECEDEE',
    muted: '#9BA1A6',
    background: '#0B0B0C',
    card: '#17181A',
    border: '#26282B',
    tint: brand,
    tabIconDefault: '#687076',
    tabIconSelected: brand,
  },
};
