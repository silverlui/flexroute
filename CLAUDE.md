# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FlexRoute is a React Native/Expo mobile app for field service job scheduling and route optimization. It displays job schedules, weather forecasts, customer information, and route maps.

## Commands

### Development
```bash
npm install          # Install dependencies
npx expo start       # Start development server
npm run android      # Start on Android
npm run ios          # Start on iOS
npm run web          # Start on web
npm run lint         # Run ESLint (expo lint)
```

### Database
```bash
npm run db:push      # Push schema to Supabase (for development)
npm run db:generate  # Generate migration files
npm run db:migrate   # Apply migrations
npm run db:studio    # Open Drizzle Studio
npm run db:seed      # Seed database with mock data
```

## Architecture

### File-based Routing (Expo Router)
- `app/` - Routes using Expo Router file-based routing
- `app/(auth)/` - Authentication and onboarding screens (welcome, sign-in, sign-up)
- `app/(tabs)/` - Tab navigator screens (Schedule, Customers, Map, More)
- `app/_layout.tsx` - Root layout with route protection
- `app/(tabs)/_layout.tsx` - Tab bar configuration

### Key Directories
- `components/` - Reusable UI components (JobCard, WeatherCard, etc.)
- `constants/` - Colors, theme, and mock data
- `context/` - React Context providers (AuthContext, JobsContext)
- `hooks/` - Custom hooks (useUserLocation, useThemeColor)
- `services/` - API services (WeatherService, GeminiService, GeocodingService)
- `lib/` - Utilities and configurations (Supabase client, database helpers)
- `db/` - Database schema and types (Drizzle ORM)
- `scripts/` - Build and utility scripts (database seeding, connection testing)

### Dependencies
- **Navigation**: expo-router, @react-navigation/bottom-tabs
- **Maps**: react-native-maps, react-native-maps-directions
- **Location**: expo-location
- **Icons**: hugeicons-react-native, @expo/vector-icons
- **Animations**: react-native-reanimated
- **Database**: @supabase/supabase-js, drizzle-orm, drizzle-kit
- **Storage**: @react-native-async-storage/async-storage

### Path Aliases
Uses `@/` alias for imports from project root (configured in tsconfig.json).

### Database Architecture
- **Backend**: Supabase (PostgreSQL)
- **Schema Management**: Drizzle ORM
- **Client**: Supabase client for direct database access from mobile app
- **Features**: Row Level Security (RLS), real-time subscriptions, authentication

See [DATABASE.md](./DATABASE.md) for complete setup instructions and usage.

### Authentication
- **Provider**: Supabase Auth
- **Methods**: Email/password, Google OAuth, Apple Sign In
- **Features**: Route protection, persistent sessions, profile management
- **Context**: `AuthContext` for global auth state management

See [AUTH.md](./AUTH.md) for authentication setup and usage.
