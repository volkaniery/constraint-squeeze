import type { DomainId } from '../types/game';

export type SceneThemeId = 'default' | DomainId;

export interface DomainTheme {
  id: SceneThemeId;
  skyTop: string;
  skyMid: string;
  skyBot: string;
  panelBg: string;
  panelSolid: string;
  borderPixel: string;
  borderStrong: string;
  elevated: string;
  elevatedHover: string;
  accent: string;
  accentShadow: string;
  accentInk: string;
  accentTint: string;
}

export const DOMAIN_THEMES: Record<SceneThemeId, DomainTheme> = {
  default: {
    id: 'default',
    skyTop: '#141926',
    skyMid: '#212A3E',
    skyBot: '#151C2C',
    panelBg: 'rgba(13, 16, 24, 0.91)',
    panelSolid: '#121621',
    borderPixel: '#36415C',
    borderStrong: '#526287',
    elevated: '#1B2233',
    elevatedHover: '#242D42',
    accent: '#E8B042',
    accentShadow: '#946B1B',
    accentInk: '#12100B',
    accentTint: 'rgba(232, 176, 66, 0.16)',
  },
  countries: {
    id: 'countries',
    skyTop: '#0F1C2E',
    skyMid: '#1B314D',
    skyBot: '#13243B',
    panelBg: 'rgba(10, 18, 30, 0.91)',
    panelSolid: '#0F1A2B',
    borderPixel: '#2B496B',
    borderStrong: '#4670A1',
    elevated: '#14243B',
    elevatedHover: '#1D3352',
    accent: '#5CC8FF',
    accentShadow: '#2375A3',
    accentInk: '#07141F',
    accentTint: 'rgba(92, 200, 255, 0.16)',
  },
  cinema: {
    id: 'cinema',
    skyTop: '#1B1016',
    skyMid: '#2E1924',
    skyBot: '#1C1117',
    panelBg: 'rgba(19, 11, 16, 0.92)',
    panelSolid: '#1A1016',
    borderPixel: '#592D41',
    borderStrong: '#854561',
    elevated: '#291621',
    elevatedHover: '#381F2D',
    accent: '#F56E6E',
    accentShadow: '#9E3131',
    accentInk: '#1C0A0A',
    accentTint: 'rgba(245, 110, 110, 0.17)',
  },
  elements: {
    id: 'elements',
    skyTop: '#0A1A17',
    skyMid: '#122E28',
    skyBot: '#0B1F1B',
    panelBg: 'rgba(9, 19, 17, 0.92)',
    panelSolid: '#0E1F1C',
    borderPixel: '#234F44',
    borderStrong: '#377868',
    elevated: '#112722',
    elevatedHover: '#18362F',
    accent: '#4EE08A',
    accentShadow: '#1D8248',
    accentInk: '#061A0F',
    accentTint: 'rgba(78, 224, 138, 0.16)',
  },
};

export function applyDomainTheme(themeId: SceneThemeId): void {
  if (typeof document === 'undefined') return;
  const theme = DOMAIN_THEMES[themeId] ?? DOMAIN_THEMES.default;
  const root = document.documentElement;
  root.style.setProperty('--bg-canvas', theme.skyTop);
  root.style.setProperty('--bg-panel', theme.panelBg);
  root.style.setProperty('--bg-panel-solid', theme.panelSolid);
  root.style.setProperty('--bg-elevated', theme.elevated);
  root.style.setProperty('--bg-elevated-hover', theme.elevatedHover);
  root.style.setProperty('--border-pixel', theme.borderPixel);
  root.style.setProperty('--border-strong', theme.borderStrong);
  root.style.setProperty('--cat-accent', theme.accent);
  root.style.setProperty('--cat-accent-shadow', theme.accentShadow);
  root.style.setProperty('--cat-accent-ink', theme.accentInk);
  root.style.setProperty('--cat-accent-tint', theme.accentTint);
}
