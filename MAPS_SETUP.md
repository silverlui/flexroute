# Maps Setup Guide - Amazon Location Services

This guide explains how the map functionality works in FlexRoute using react-native-maps with Amazon Location Services.

## Overview

FlexRoute uses [react-native-maps](https://github.com/react-native-maps/react-native-maps) for map display and is integrated with **Amazon Location Services** for location-based features. The implementation uses native map providers (Apple Maps on iOS, Google Maps on Android) for rendering, while Amazon Location Services can be used for geocoding, routing, and other location services.

## Current Setup

### Amazon Location Services API Key

The app comes pre-configured with an Amazon Location Services API key:

```
v1.public.eyJqdGkiOiJmMDU3YjViYi00Y2I1LTQ1MTUtOTA4Mi01NjU2MzQyYjQ4YjUifVgwziHGpxsn_qO7gTsR6UuBz_vOqgYSEgpYbGjmfKdfc7EWsvW2cWnah6_g1hkFZI0PjXqCNd4Wt1RBxTVjOwnCk1v2nkOuLoR6S3CmmNI-iiewxpgn85HpvaKg6JYMJANheQwjUrdqe40VTl9FwXyur6YeO1oSHF7XabZ_xxvUouG8dZSgWIuIFQbG4RsyC-1XzAnGeTIiZYHmKvLz16E1sCYVfi1wJkWrij9q3kMLUuAS1LyxuGrvSbBVGHcHU6XpgHQnx7dvBCqQpGwFCBbnwnBSn3i6j-DagYDzHVBkWQGxLA28j8ReG6ZHDN68iYRnQ0_Ic35TMltDgAw0sv0.ZWU0ZWIzMTktMWRhNi00Mzg0LTllMzYtNzlmMDU3MjRmYTkx
```

This key is stored in `app/(tabs)/map.tsx` and is ready to use for Amazon Location Services API calls.

### Map Providers

- **iOS**: Uses Apple Maps (native iOS map provider)
- **Android**: Uses Google Maps (default Android map provider)
- **Amazon Location Services**: API key ready for geocoding, routing, and place search

### No Additional Setup Required

Unlike Google Maps which requires API keys to be configured in `app.json`, the current setup works out of the box:

1. ✅ Maps display on both iOS and Android
2. ✅ Location tracking enabled
3. ✅ Amazon Location Services API key integrated
4. ✅ All permissions configured

## Running the App

Simply start the app and navigate to the Map tab:

```bash
# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

The map will automatically:
- Request location permissions
- Display your current location
- Show interactive map controls

## Map Features

### Current Implementation

The map component (`app/(tabs)/map.tsx`) includes:

- **Location Tracking**: Real-time user location display
- **Interactive Controls**: Zoom, pan, compass, scale
- **Markers**: Custom markers for locations
- **Permissions**: Automatic permission handling
- **Error Handling**: Graceful error messages
- **Loading States**: User-friendly loading indicators

### Code Structure

```typescript
// Amazon Location Services API Key
const AMAZON_LOCATION_API_KEY = 'v1.public...';

// Map component uses react-native-maps
<MapView
  style={styles.map}
  initialRegion={initialRegion}
  showsUserLocation={true}
  showsMyLocationButton={true}
  showsCompass={true}
  showsScale={true}
/>
```

## Amazon Location Services Integration

### What's Available

The Amazon Location Services API key can be used for:

1. **Geocoding** - Convert addresses to coordinates
2. **Reverse Geocoding** - Convert coordinates to addresses
3. **Route Calculation** - Calculate routes between points
4. **Place Search** - Search for places and points of interest
5. **Geofencing** - Create virtual boundaries
6. **Device Tracking** - Track device positions

### Example: Geocoding with Amazon Location Services

Here's how you can use the API key for geocoding:

```typescript
const geocodeAddress = async (address: string) => {
  const url = `https://places.geo.us-east-1.amazonaws.com/places/v0/indexes/FlexRoutePlaceIndex/search/text`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': AMAZON_LOCATION_API_KEY,
    },
    body: JSON.stringify({
      Text: address,
      MaxResults: 5,
    }),
  });
  
  const data = await response.json();
  return data.Results;
};
```

### Example: Route Calculation

```typescript
const calculateRoute = async (start: [number, number], end: [number, number]) => {
  const url = `https://routes.geo.us-east-1.amazonaws.com/routes/v0/calculators/FlexRouteCalculator/calculate/route`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': AMAZON_LOCATION_API_KEY,
    },
    body: JSON.stringify({
      DeparturePosition: start,
      DestinationPosition: end,
      TravelMode: 'Car',
    }),
  });
  
  const data = await response.json();
  return data;
};
```

## Customization

### Adding Custom Markers

```typescript
<MapView>
  <Marker
    coordinate={{ latitude: 37.78825, longitude: -122.4324 }}
    title="Job Location"
    description="123 Main St"
    pinColor="red"
  />
</MapView>
```

### Adding Routes/Polylines

```typescript
import { Polyline } from 'react-native-maps';

<MapView>
  <Polyline
    coordinates={[
      { latitude: 37.8025259, longitude: -122.4351431 },
      { latitude: 37.7896386, longitude: -122.421646 },
    ]}
    strokeColor="#007AFF"
    strokeWidth={4}
  />
</MapView>
```

### Custom Map Styles

```typescript
<MapView
  mapType="standard" // or "satellite", "hybrid", "terrain"
  customMapStyle={customMapStyleJSON} // Custom styling
/>
```

## Troubleshooting

### Map is blank

1. **Check Location Permissions**: Ensure location permissions are granted
2. **Check Network**: Map tiles require internet connection
3. **Restart App**: Sometimes a fresh restart helps
4. **Check Logs**: Look for errors in the console

### Location not showing

1. **iOS Simulator**: Set a custom location in Debug > Location
2. **Android Emulator**: Use extended controls to set location
3. **Physical Device**: Ensure GPS is enabled and permissions granted

### Permission Denied

- **iOS**: Settings > Privacy > Location Services > FlexRoute
- **Android**: Settings > Apps > FlexRoute > Permissions > Location

## Platform-Specific Notes

### iOS

- Uses Apple Maps by default
- Location permissions configured in `app.json` infoPlist
- Requires location simulation in simulator for testing

### Android

- Uses Google Maps by default
- Location permissions configured in `app.json` android.permissions
- May need Google Play Services for full functionality

## Performance Tips

1. **Limit Markers**: Don't render too many markers at once
2. **Use Clustering**: Implement marker clustering for many points
3. **Optimize Re-renders**: Use React.memo for marker components
4. **Cache Data**: Cache geocoding results to reduce API calls

## Security Best Practices

### API Key Management

Currently, the Amazon Location Services API key is hardcoded in the component. For production:

1. **Use Environment Variables**:
```typescript
import Constants from 'expo-constants';
const API_KEY = Constants.expoConfig?.extra?.amazonLocationApiKey;
```

2. **Configure in app.config.js**:
```javascript
export default {
  extra: {
    amazonLocationApiKey: process.env.AMAZON_LOCATION_API_KEY,
  },
};
```

3. **Use `.env` file** with `expo-constants` or `react-native-dotenv`

### API Key Restrictions

In AWS Console, restrict your API key:
- Set usage limits
- Restrict to specific referers
- Enable only required services
- Monitor usage in CloudWatch

## Advanced Features to Implement

### 1. Route Optimization
- Calculate optimal routes between multiple stops
- Use Amazon Location Services Route Calculator
- Display turn-by-turn directions

### 2. Place Search
- Search for addresses and places
- Auto-complete for address input
- Display search results on map

### 3. Geofencing
- Create virtual boundaries for job sites
- Trigger notifications when entering/leaving areas
- Track time spent at locations

### 4. Offline Maps
- Cache map tiles for offline use
- Store frequently visited areas
- Sync when connection available

### 5. Real-time Tracking
- Track multiple devices/users
- Display fleet positions on map
- Historical route playback

## Resources

### Documentation
- [react-native-maps](https://github.com/react-native-maps/react-native-maps)
- [Amazon Location Services](https://docs.aws.amazon.com/location/)
- [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/)

### Amazon Location Services APIs
- [Maps API](https://docs.aws.amazon.com/location/latest/APIReference/API_Operations_Amazon_Location_Service_Maps_V2.html)
- [Places API](https://docs.aws.amazon.com/location/latest/APIReference/API_Operations_Amazon_Location_Service_Places_V2.html)
- [Routes API](https://docs.aws.amazon.com/location/latest/APIReference/API_Operations_Amazon_Location_Service_Routes_V2.html)

### Tutorials
- [Getting Started with Amazon Location Service](https://aws.amazon.com/location/getting-started/)
- [React Native Maps Tutorial](https://www.reactnative.express/app/maps)

## Support

If you encounter issues:

1. Check the [react-native-maps Issues](https://github.com/react-native-maps/react-native-maps/issues)
2. Review [Amazon Location Service FAQs](https://aws.amazon.com/location/faqs/)
3. Check [Expo Forums](https://forums.expo.dev/)
4. Ensure dependencies are up to date: `npm update`

## Cost Considerations

Amazon Location Services pricing:
- Free tier available (check AWS pricing page)
- Pay-per-request after free tier
- Monitor usage in AWS Console
- Set up billing alerts

## Next Steps

Consider implementing:
- [ ] Address search functionality
- [ ] Route calculation and navigation
- [ ] Multiple markers for job locations
- [ ] Geofencing for job sites
- [ ] Real-time location sharing
- [ ] Offline map caching
- [ ] Custom map themes
- [ ] Location history tracking
