/**
 * Flexroute Premium Color Palette
 * Dark mode focused, vibrant accents.
 */

export const Colors = {
  dark: {
    background: '#0A0A0A', // Near black
    surface: '#141414',    // Dark grey
    surfaceHighlight: '#1F1F1F', // Medium dark grey
    text: '#FFFFFF',       // White
    textSecondary: '#6B7280', // Grey 500
    primary: '#3B82F6',    // Blue 500
    secondary: '#8B5CF6',  // Violet 500
    accent: '#1E3A8A',     // Blue 900 (dark blue)
    success: '#22C55E',    // Green 500
    warning: '#F59E0B',    // Amber 500
    error: '#EF4444',      // Red 500
    info: '#06B6D4',       // Cyan 500
    border: '#262626',     // Neutral 800
  },
  light: {
    // Fallback for light mode if needed, but design is dark-first
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceHighlight: '#F1F5F9',
    text: '#0F172A',
    textSecondary: '#64748B',
    primary: '#5FA5F8',
    secondary: '#6366F1',
    accent: '#EC4899',
    success: '#22C55E',
    warning: '#EAB308',
    error: '#EF4444',
    info: '#5FA5F8',
    border: '#E2E8F0',
  },
};

export default Colors.dark; // Default export is dark theme
