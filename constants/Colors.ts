/**
 * Flexroute Premium Color Palette
 * Dark mode focused, vibrant accents.
 */

export const Colors = {
  dark: {
    background: '#0F172A', // Slate 900
    surface: '#1E293B',    // Slate 800
    surfaceHighlight: '#334155', // Slate 700
    text: '#F8FAFC',       // Slate 50
    textSecondary: '#94A3B8', // Slate 400
    primary: '#38BDF8',    // Sky 400
    secondary: '#818CF8',  // Indigo 400
    accent: '#F472B6',     // Pink 400
    success: '#4ADE80',    // Green 400
    warning: '#FACC15',    // Yellow 400
    error: '#F87171',      // Red 400
    info: '#60A5FA',       // Blue 400
    border: '#334155',     // Slate 700
  },
  light: {
    // Fallback for light mode if needed, but design is dark-first
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceHighlight: '#F1F5F9',
    text: '#0F172A',
    textSecondary: '#64748B',
    primary: '#0EA5E9',
    secondary: '#6366F1',
    accent: '#EC4899',
    success: '#22C55E',
    warning: '#EAB308',
    error: '#EF4444',
    info: '#3B82F6',
    border: '#E2E8F0',
  },
};

export default Colors.dark; // Default export is dark theme
