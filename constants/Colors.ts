/**
 * Flexroute Clean Color Palette
 * Inspired by minimal white/black design with subtle greys.
 */

export const Colors = {
  light: {
    background: '#FFFFFF',    // Primary/0 - Pure white
    surface: '#FFFFFF',       // Primary/0 - Pure white
    surfaceHighlight: '#F8F8F8', // Slightly off-white for subtle contrast
    text: '#1A1A1A',          // Primary/900 - Near black
    textSecondary: '#999999', // Primary/400 - Medium grey
    primary: '#1A1A1A',       // Primary/900 - Near black for primary actions
    secondary: '#666666',     // Dark grey
    accent: '#1A1A1A',        // Primary/900
    success: '#22C55E',       // Green
    warning: '#F59E0B',       // Amber
    error: '#ED1010',         // Error/Red from Figma
    info: '#06B6D4',          // Cyan
    border: '#E6E6E6',        // Primary/100 - Very light grey
    borderLight: '#F0F0F0',   // Even lighter border
    inactive: '#999999',      // Primary/400 - For inactive icons
    divider: '#E6E6E6',       // Primary/100 - Section dividers
  },
  dark: {
    background: '#0A0A0A',
    surface: '#141414',
    surfaceHighlight: '#1F1F1F',
    text: '#FFFFFF',
    textSecondary: '#999999',
    primary: '#3B82F6',
    secondary: '#8B5CF6',
    accent: '#1E3A8A',
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#ED1010',
    info: '#06B6D4',
    border: '#262626',
    borderLight: '#1F1F1F',
    inactive: '#666666',
    divider: '#262626',
  },
};

export default Colors.light; // Default export is light theme
