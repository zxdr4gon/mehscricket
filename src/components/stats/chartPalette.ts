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
  accent: '#3d8bff',
  grid: '#26345a',
  axis: '#9badc9',
  text: '#e7ecf7',
  surface: '#172340',
  border: '#26345a',
};

const LIGHT: ChartPalette = {
  accent: '#1d5fd1',
  grid: '#d5ddea',
  axis: '#4a5670',
  text: '#121a2b',
  surface: '#ffffff',
  border: '#d5ddea',
};

export function chartPalette(theme: Theme): ChartPalette {
  return theme === 'light' ? LIGHT : DARK;
}
