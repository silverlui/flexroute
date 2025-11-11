# Development Build Setup

## Why You Need a Development Build

The error you're seeing (`'RNMapsAirModule' could not be found`) occurs because **react-native-maps requires native code** that isn't included in Expo Go.

**Expo Go** is a sandbox app that contains a preset collection of native modules, but it doesn't include `react-native-maps`.

**Development Build** is a custom version of your app that includes all the native modules you need, including react-native-maps.

## Solution Options

### Option 1: Create a Development Build (Recommended)

This is the proper way to test your app with react-native-maps on a physical device or simulator.

#### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

#### Step 2: Login to Expo

```bash
eas login
```

If you don't have an Expo account, create one at https://expo.dev

#### Step 3: Configure EAS Build

```bash
eas build:configure
```

This will create an `eas.json` file in your project.

#### Step 4: Build for iOS Simulator (macOS only)

```bash
eas build --profile development --platform ios --local
```

Or for cloud build:

```bash
eas build --profile development --platform ios
```

#### Step 5: Install the Development Build

After the build completes:

**For local build:**
```bash
# The build will create a .app file
# Drag it to your iOS simulator
```

**For cloud build:**
```bash
# Download the build from the link provided
# Install it on your simulator
```

#### Step 6: Start the Development Server

```bash
npx expo start --dev-client
```

Then press `i` to open on iOS simulator.

### Option 2: Build for Android

```bash
# For Android emulator
eas build --profile development --platform android --local

# After build, install on emulator
adb install path-to-your-apk.apk

# Start dev server
npx expo start --dev-client
```

### Option 3: Test on Web (Quick Testing)

While web doesn't support all map features, you can test the basic UI:

```bash
npm run web
```

**Note:** react-native-maps has limited support on web, but you can at least verify the UI layout.

### Option 4: Use Expo Prebuild (Advanced)

This gives you full control over native code:

```bash
npx expo prebuild

# Then run:
# For iOS (macOS only):
npm run ios

# For Android:
npm run android
```

**Warning:** This ejects your project and you'll need to manage native code directly.

## Quick Start (Recommended for Beginners)

If you want to get started quickly:

### 1. Set up for local development build:

```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo (create account if needed)
eas login

# Configure EAS
eas build:configure

# Build for iOS simulator (macOS)
eas build --profile development --platform ios
```

### 2. Wait for the build (5-15 minutes for cloud build)

### 3. Download and install the build

### 4. Start the dev server:

```bash
npx expo start --dev-client
```

### 5. Press `i` to open in your development build

## Troubleshooting

### "Command not found: eas"

Install EAS CLI globally:
```bash
npm install -g eas-cli
```

### Build fails with signing errors (iOS)

For development builds, you can use automatic signing:
- Log in with your Apple ID in Xcode
- EAS will handle provisioning profiles automatically

### "No devices found"

- Make sure your iOS simulator is running
- For Android, make sure your emulator is running
- Use `adb devices` to check Android devices

### Build is slow

First time builds take 10-20 minutes. Subsequent builds are faster (5-10 minutes).

Consider using `--local` flag if you have Xcode installed:
```bash
eas build --profile development --platform ios --local
```

## Alternative: Simplify with Expo Dev Client

You can also install Expo Dev Client directly:

```bash
npx expo install expo-dev-client

# Then build
eas build --profile development --platform ios
```

## Understanding Build Profiles

Your `eas.json` will have different profiles:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "distribution": "store"
    }
  }
}
```

- **development**: For testing with hot reload
- **preview**: For sharing with testers
- **production**: For App Store/Play Store submission

## Cost

- **EAS Build**: 
  - Free tier: Limited builds per month
  - Paid plans available for unlimited builds
  - Local builds are free (requires Xcode/Android Studio)

## Next Steps After Building

Once you have your development build running:

1. ✅ Map will work properly
2. ✅ All native modules available
3. ✅ Hot reload enabled
4. ✅ Can test location services
5. ✅ Full react-native-maps functionality

## Quick Reference

```bash
# Complete workflow
npm install -g eas-cli
eas login
eas build:configure
eas build --profile development --platform ios
# Wait for build...
# Install build on device/simulator
npx expo start --dev-client
# Press 'i' for iOS or 'a' for Android
```

## Resources

- [Expo Dev Client Docs](https://docs.expo.dev/develop/development-builds/introduction/)
- [EAS Build Docs](https://docs.expo.dev/build/introduction/)
- [react-native-maps with Expo](https://docs.expo.dev/versions/latest/sdk/map-view/)

## Summary

**The key point:** Expo Go doesn't support react-native-maps. You need a development build to test the map functionality on mobile devices.

For the fastest route:
1. Run `eas build --profile development --platform ios` (or android)
2. Wait for build
3. Install and run with `npx expo start --dev-client`

The app is now properly configured with the react-native-maps plugin in app.json, so building should work smoothly!

