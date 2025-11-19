# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FlexRoute is a React Native/Expo mobile app for field service job scheduling and route optimization. It displays job schedules, weather forecasts, customer information, and route maps.

## Commands

```bash
npm install          # Install dependencies
npx expo start       # Start development server
npm run android      # Start on Android
npm run ios          # Start on iOS
npm run web          # Start on web
npm run lint         # Run ESLint (expo lint)
```

## Architecture

### File-based Routing (Expo Router)
- `app/` - Routes using Expo Router file-based routing
- `app/(tabs)/` - Tab navigator screens (Schedule, Customers, Map, More)
- `app/_layout.tsx` - Root layout
- `app/(tabs)/_layout.tsx` - Tab bar configuration

### Key Directories
- `components/` - Reusable UI components (JobCard, WeatherCard, etc.)
- `constants/` - Colors, theme, and mock data
- `hooks/` - Custom hooks (useUserLocation, useThemeColor)
- `services/` - API services (WeatherService)

### Dependencies
- **Navigation**: expo-router, @react-navigation/bottom-tabs
- **Maps**: react-native-maps, react-native-maps-directions
- **Location**: expo-location
- **Icons**: hugeicons-react-native, @expo/vector-icons
- **Animations**: react-native-reanimated

### Path Aliases
Uses `@/` alias for imports from project root (configured in tsconfig.json).
