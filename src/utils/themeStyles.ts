import { VibeTheme } from '../types';

export interface VibeStyle {
  name: string;
  tagline: string;
  primary: string;
  primaryGlow: string;
  secondary: string;
  secondaryGlow: string;
  accent: string;
  bgGradient: string;
  orbGradient: string[];
  ringColor: string;
  textColor: string;
}

export const VIBE_THEMES: Record<VibeTheme, VibeStyle> = {
  cyber_neon: {
    name: 'Cyber Neon',
    tagline: 'Electric Hot Pink & Cyber Cyan',
    primary: '#ec4899', // pink-500
    primaryGlow: 'rgba(236, 72, 153, 0.45)',
    secondary: '#06b6d4', // cyan-500
    secondaryGlow: 'rgba(6, 182, 212, 0.35)',
    accent: '#f43f5e',
    bgGradient: 'radial-gradient(ellipse at 50% 30%, #1f0c24 0%, #0c0817 50%, #06050b 100%)',
    orbGradient: ['#ff2a85', '#8b5cf6', '#00f0ff'],
    ringColor: 'border-pink-500/40',
    textColor: 'text-pink-400',
  },
  rose_gold: {
    name: 'Rose Gold',
    tagline: 'Chic Metallic & Warm Blush',
    primary: '#f43f5e',
    primaryGlow: 'rgba(244, 63, 94, 0.4)',
    secondary: '#fb7185',
    secondaryGlow: 'rgba(251, 113, 133, 0.3)',
    accent: '#fda4af',
    bgGradient: 'radial-gradient(ellipse at 50% 30%, #260d15 0%, #13080e 50%, #070407 100%)',
    orbGradient: ['#fb7185', '#e11d48', '#f59e0b'],
    ringColor: 'border-rose-400/40',
    textColor: 'text-rose-300',
  },
  electric_cyan: {
    name: 'Electric Cyan',
    tagline: 'Deep Cyber Blue & Turquoise',
    primary: '#06b6d4',
    primaryGlow: 'rgba(6, 182, 212, 0.45)',
    secondary: '#3b82f6',
    secondaryGlow: 'rgba(59, 130, 246, 0.35)',
    accent: '#67e8f9',
    bgGradient: 'radial-gradient(ellipse at 50% 30%, #092032 0%, #06111f 50%, #03070d 100%)',
    orbGradient: ['#00f5d4', '#00bbf9', '#7b2cbf'],
    ringColor: 'border-cyan-400/40',
    textColor: 'text-cyan-300',
  },
  midnight_purple: {
    name: 'Midnight Purple',
    tagline: 'Mysterious Violet & Deep Amethyst',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.45)',
    secondary: '#6366f1',
    secondaryGlow: 'rgba(99, 102, 241, 0.35)',
    accent: '#c084fc',
    bgGradient: 'radial-gradient(ellipse at 50% 30%, #200d33 0%, #10061f 50%, #06020c 100%)',
    orbGradient: ['#c084fc', '#7c3aed', '#ec4899'],
    ringColor: 'border-purple-400/40',
    textColor: 'text-purple-300',
  },
  crimson_fire: {
    name: 'Crimson Fire',
    tagline: 'Bold Fiery Scarlet & Amber Flare',
    primary: '#ef4444',
    primaryGlow: 'rgba(239, 68, 68, 0.45)',
    secondary: '#f97316',
    secondaryGlow: 'rgba(249, 115, 22, 0.35)',
    accent: '#fbbf24',
    bgGradient: 'radial-gradient(ellipse at 50% 30%, #2e0c0c 0%, #170707 50%, #0a0303 100%)',
    orbGradient: ['#ff0055', '#ff5400', '#ffbd00'],
    ringColor: 'border-red-500/40',
    textColor: 'text-red-400',
  },
  emerald_matrix: {
    name: 'Emerald Matrix',
    tagline: 'Cyberpunk Neon Green & Slate',
    primary: '#10b981',
    primaryGlow: 'rgba(16, 185, 129, 0.45)',
    secondary: '#06b6d4',
    secondaryGlow: 'rgba(6, 182, 212, 0.35)',
    accent: '#34d399',
    bgGradient: 'radial-gradient(ellipse at 50% 30%, #07261a 0%, #04140e 50%, #020805 100%)',
    orbGradient: ['#00f5d4', '#10b981', '#064e3b'],
    ringColor: 'border-emerald-400/40',
    textColor: 'text-emerald-300',
  },
};
