# FlexRoute

A React Native application built with Expo for flexible route management and mapping.

## Features

- 🗺️ Interactive Maps with react-native-maps (powered by Amazon Location Services)
- 📅 Schedule Management
- 👥 Client Management
- 📱 Cross-platform (iOS & Android)
- 🎨 Modern UI with NativeWind/Tailwind CSS

## Setup

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for macOS) or Android Studio (for Android development)

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd flexroute
```

2. Install dependencies
```bash
npm install
```

3. The app is pre-configured with Amazon Location Services
   - The Amazon Location Services API key is already integrated
   - No additional map API setup required
   - Maps will work on both iOS (Apple Maps) and Android (Google Maps) out of the box

### ⚠️ Important: Development Build Required

**react-native-maps requires a development build** - it won't work in Expo Go.

**Quick Setup:**

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure and build
eas build:configure
eas build --profile development --platform ios

# After build completes, start dev server
npx expo start --dev-client
```

See [DEVELOPMENT_BUILD.md](DEVELOPMENT_BUILD.md) for detailed instructions.

### Running the App

**For Development Build (with Maps):**

```bash
# Start the development server with dev client
npx expo start --dev-client

# Press 'i' for iOS or 'a' for Android
```

**For Web (Maps not available, shows instructions):**

```bash
npm run web
```

Note: Web version displays a helpful fallback UI with build instructions and location coordinates, but doesn't show the actual map.

## Project Structure

```
flexroute/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx       # Home screen
│   │   ├── schedule.tsx    # Schedule screen
│   │   ├── clients.tsx     # Clients screen
│   │   └── map.tsx         # Map screen with react-native-maps
│   ├── job/
│   │   └── [id].tsx        # Dynamic job detail screen
│   ├── _layout.tsx         # Root layout
│   └── modal.tsx           # Modal screen
├── components/             # Reusable components
├── constants/              # App constants and theme
└── hooks/                  # Custom hooks
```

## Technologies Used

- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tooling
- **Expo Router** - File-based routing
- **react-native-maps** - Maps integration
- **Amazon Location Services** - Location and mapping services
- **expo-location** - Location permissions and tracking
- **NativeWind** - Tailwind CSS for React Native
- **TypeScript** - Type safety

## Map Features

The Map tab includes:
- **Real-time location tracking** - See your current position on the map
- **Interactive map controls** - Zoom, pan, and navigate the map
- **Location markers** - Visual indicators for your position
- **My Location button** - Quick navigation to your current location
- **Compass and scale** - Orientation and distance reference
- **Smart permissions** - Automatic handling of location permissions
- **Cross-platform support** - Uses Apple Maps on iOS, Google Maps on Android
- **Amazon Location Services integration** - Ready for advanced location features

## License

MIT