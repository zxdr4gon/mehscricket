import type { Theme } from '../../app/preferences';

/**
 * Chart colours per theme. These mirror the CSS tokens in src/styles/global.css
 * (--accent, --border, --text-muted, --text, --surface). Charts are drawn as SVG, which
 * cannot read CSS variables from props, so the values are kept here. Update both together.
 */
export interface ChartPalette {
  accent: string;
  grid: string;
  axis: string;
  text: string;
  surface: string;
  border: string;
}

const DARK: ChartPalette = {
  accent: '#6b9bf0',
  grid: '#1c3352',
  axis: '#95a5bf',
  text: '#e9f0fb',
  surface: '#0b1a30',
  border: '#1c3352',
};

const LIGHT: ChartPalette = {
  accent: '#2e69cf',
  grid: '#dde5f0',
  axis: '#5f6d86',
  text: '#0f1f3a',
  surface: '#ffffff',
  border: '#dde5f0',
};

export function chartPalette(theme: Theme): ChartPalette {
  return theme === 'light' ? LIGHT : DARK;
}
