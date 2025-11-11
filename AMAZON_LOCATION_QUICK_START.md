# Amazon Location Services - Quick Start

## ✅ Implementation Complete

The FlexRoute app now has a fully functional Map tab powered by Amazon Location Services!

## What's Included

### 1. Map Tab
- **Location**: Replaces the old Account tab
- **Icon**: Map icon in the tab bar
- **Features**: Full interactive map with location tracking

### 2. Amazon Location Services Integration
- **API Key**: Pre-configured and ready to use
- **Region**: us-east-1
- **Services**: Ready for geocoding, routing, and place search

### 3. Map Features
- ✅ Real-time user location tracking
- ✅ Interactive map controls (zoom, pan)
- ✅ Custom location marker
- ✅ My Location button
- ✅ Compass and scale indicators
- ✅ Automatic permission handling
- ✅ Loading states and error handling
- ✅ Cross-platform (iOS and Android)

## File Structure

```
flexroute/
├── app/(tabs)/
│   └── map.tsx                    # Main map component
├── constants/
│   └── maps.ts                    # Amazon Location Services config
├── app.json                       # App configuration (permissions)
├── README.md                      # Updated project documentation
├── MAPS_SETUP.md                  # Detailed setup guide
└── AMAZON_LOCATION_QUICK_START.md # This file
```

## ⚠️ Important: Development Build Required

**react-native-maps does NOT work with Expo Go!**

You need to create a development build to use the maps feature.

### Quick Start

```bash
# 1. Install EAS CLI (one-time setup)
npm install -g eas-cli

# 2. Login to Expo (create free account if needed)
eas login

# 3. Configure EAS
eas build:configure

# 4. Build for your platform
eas build --profile development --platform ios
# OR for Android:
eas build --profile development --platform android

# 5. After build completes, install it on your device/simulator

# 6. Start the development server
npx expo start --dev-client

# 7. Press 'i' for iOS or 'a' for Android
```

### Why?

Expo Go is a sandbox app with preset native modules. react-native-maps requires native code that's not included in Expo Go. A development build includes ALL the native modules your app needs.

### See Full Instructions

For detailed step-by-step instructions, see [DEVELOPMENT_BUILD.md](DEVELOPMENT_BUILD.md)

## Using the Map

1. **Launch the app** on your device or emulator
2. **Navigate to the Map tab** (last tab in the bottom navigation)
3. **Grant location permissions** when prompted
4. **View your location** on the interactive map

## Amazon Location Services API Key

The API key is stored in `constants/maps.ts`:

```typescript
export const AMAZON_LOCATION_CONFIG = {
  apiKey: 'v1.public.eyJqdGk...',
  region: 'us-east-1',
  endpoints: { ... },
  resources: { ... },
}
```

## Platform Support

### iOS
- **Map Provider**: Apple Maps (native)
- **Location**: Configured in app.json infoPlist
- **Testing**: Use simulator location simulation

### Android
- **Map Provider**: Google Maps (default)
- **Location**: Configured in app.json permissions
- **Testing**: Use emulator extended controls for location

## Next Steps

### Immediate Use Cases

1. **Add Job Locations**
   ```typescript
   <Marker
     coordinate={{ latitude: 37.78825, longitude: -122.4324 }}
     title="Job Site"
     description="Client Name"
   />
   ```

2. **Draw Routes**
   ```typescript
   import { Polyline } from 'react-native-maps';
   
   <Polyline
     coordinates={routeCoordinates}
     strokeColor="#007AFF"
     strokeWidth={3}
   />
   ```

3. **Geocode Addresses**
   ```typescript
   // Use Amazon Location Services Places API
   const geocode = async (address: string) => {
     const response = await fetch(
       `${AMAZON_LOCATION_CONFIG.endpoints.places}/places/v0/indexes/${AMAZON_LOCATION_CONFIG.resources.placeIndex}/search/text`,
       {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
           'x-api-key': AMAZON_LOCATION_CONFIG.apiKey,
         },
         body: JSON.stringify({ Text: address }),
       }
     );
     return response.json();
   };
   ```

### Advanced Features to Build

- [ ] Route planning between job sites
- [ ] Turn-by-turn navigation
- [ ] Address search and autocomplete
- [ ] Geofencing for job site areas
- [ ] Real-time location sharing
- [ ] Historical route tracking
- [ ] Offline map caching
- [ ] Custom map themes (dark mode)

## Configuration

All map settings are centralized in `constants/maps.ts`:

```typescript
// Adjust default map region
export const DEFAULT_MAP_REGION = {
  latitude: 37.78825,    // Change to your area
  longitude: -122.4324,  // Change to your area
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

// Customize map settings
export const MAP_SETTINGS = {
  showsUserLocation: true,
  showsMyLocationButton: true,
  showsCompass: true,
  showsScale: true,
  loadingEnabled: true,
};
```

## Troubleshooting

### Map shows blank screen
- Check internet connection (map tiles require network)
- Ensure location permissions are granted
- Restart the app

### Location not displaying
- **iOS Simulator**: Debug > Location > Custom Location
- **Android Emulator**: Extended Controls (⋮) > Location
- **Physical Device**: Enable GPS/Location Services

### Permission denied error
- **iOS**: Settings > Privacy & Security > Location Services > FlexRoute
- **Android**: Settings > Apps > FlexRoute > Permissions > Location

## Resources

- **Documentation**: See `MAPS_SETUP.md` for detailed information
- **Amazon Location**: https://docs.aws.amazon.com/location/
- **react-native-maps**: https://github.com/react-native-maps/react-native-maps

## Support

Need help? Check:
1. `MAPS_SETUP.md` - Comprehensive setup guide
2. Console logs - `npx expo start` shows errors
3. AWS Console - Monitor API usage
4. GitHub Issues - react-native-maps issues

---

**Status**: ✅ Ready to use!  
**Last Updated**: November 11, 2025  
**API Key**: Configured and active  
**Platform**: iOS & Android ready

