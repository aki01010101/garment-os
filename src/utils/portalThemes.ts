import { StorePortalTheme } from '../types';

export interface PortalThemePreset {
  id: string;
  name: string;
  description: string;
  theme: StorePortalTheme;
}

export const DEFAULT_PORTAL_THEME: StorePortalTheme = {
  presetId: 'midnight_luxury',
  backgroundType: 'gradient',
  bgColor1: '#0f172a',
  bgColor2: '#1e1b4b',
  isDark: true,
  accentColor: '#f59e0b',
  buttonShape: 'rounded',
  buttonStyle: 'filled',
  fontFamily: 'sans',
};

export const PORTAL_THEME_PRESETS: PortalThemePreset[] = [
  {
    id: 'midnight_luxury',
    name: 'Midnight Luxury',
    description: 'Deep indigo & gold accents',
    theme: DEFAULT_PORTAL_THEME,
  },
  {
    id: 'rose_boutique',
    name: 'Rose Boutique',
    description: 'Soft blush & rose-gold editorial',
    theme: {
      presetId: 'rose_boutique',
      backgroundType: 'gradient',
      bgColor1: '#fff1f2',
      bgColor2: '#ffe4e6',
      isDark: false,
      accentColor: '#be123c',
      buttonShape: 'pill',
      buttonStyle: 'filled',
      fontFamily: 'serif',
    },
  },
  {
    id: 'emerald_royal',
    name: 'Royal Emerald',
    description: 'Rich forest green & gold',
    theme: {
      presetId: 'emerald_royal',
      backgroundType: 'gradient',
      bgColor1: '#022c22',
      bgColor2: '#064e3b',
      isDark: true,
      accentColor: '#fbbf24',
      buttonShape: 'soft',
      buttonStyle: 'filled',
      fontFamily: 'serif',
    },
  },
  {
    id: 'minimal_chalk',
    name: 'Minimal Chalk',
    description: 'Clean ivory & crisp ink',
    theme: {
      presetId: 'minimal_chalk',
      backgroundType: 'solid',
      bgColor1: '#f8fafc',
      bgColor2: '#f1f5f9',
      isDark: false,
      accentColor: '#0f172a',
      buttonShape: 'square',
      buttonStyle: 'outline',
      fontFamily: 'sans',
    },
  },
  {
    id: 'sunset_terracotta',
    name: 'Warm Terracotta',
    description: 'Earthy rust & warm sand',
    theme: {
      presetId: 'sunset_terracotta',
      backgroundType: 'gradient',
      bgColor1: '#fffbeb',
      bgColor2: '#fed7aa',
      isDark: false,
      accentColor: '#c2410c',
      buttonShape: 'pill',
      buttonStyle: 'filled',
      fontFamily: 'rounded',
    },
  },
  {
    id: 'cyber_violet',
    name: 'Obsidian Violet',
    description: 'Modern dark with electric glow',
    theme: {
      presetId: 'cyber_violet',
      backgroundType: 'gradient',
      bgColor1: '#09090b',
      bgColor2: '#2e1065',
      isDark: true,
      accentColor: '#8b5cf6',
      buttonShape: 'pill',
      buttonStyle: 'glass',
      fontFamily: 'mono',
    },
  },
];

export function getPortalButtonRadiusClass(shape: StorePortalTheme['buttonShape']): string {
  switch (shape) {
    case 'pill':
      return 'rounded-full';
    case 'square':
      return 'rounded-none';
    case 'soft':
      return 'rounded-2xl';
    default:
      return 'rounded-xl';
  }
}

export function getPortalFontStyle(font: StorePortalTheme['fontFamily']): React.CSSProperties {
  switch (font) {
    case 'serif':
      return { fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif' };
    case 'mono':
      return { fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace' };
    case 'rounded':
      return { fontFamily: 'ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif' };
    default:
      return { fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif' };
  }
}
