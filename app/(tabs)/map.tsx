import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DEFAULT_MAP_REGION, MAP_SETTINGS } from '@/constants/maps';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

// Conditionally import MapView only on native platforms
let MapView: any = null;
let Marker: any = null;

if (Platform.OS !== 'web') {
  const maps = require('react-native-maps');
  MapView = maps.default;
  Marker = maps.Marker;
}

export default function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Permission to access location was denied');
          setLoading(false);
          return;
        }

        let currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
        setLoading(false);
      } catch (error) {
        setErrorMsg('Error getting location');
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
        <ThemedText style={styles.loadingText}>Loading map...</ThemedText>
      </ThemedView>
    );
  }

  if (errorMsg) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>{errorMsg}</ThemedText>
      </ThemedView>
    );
  }

  // Web fallback - Maps don't work on web
  if (Platform.OS === 'web') {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="title" style={styles.webTitle}>🗺️ Map View</ThemedText>
        <ThemedText style={styles.webMessage}>
          Maps are not available on web.
        </ThemedText>
        <ThemedText style={styles.webSubtext}>
          To use the map feature, please run the app on iOS or Android.
        </ThemedText>
        <View style={styles.webInstructions}>
          <ThemedText style={styles.webInstructionTitle}>
            Build Instructions:
          </ThemedText>
          <ThemedText style={styles.webInstruction}>
            1. Install EAS CLI: npm install -g eas-cli
          </ThemedText>
          <ThemedText style={styles.webInstruction}>
            2. Login: eas login
          </ThemedText>
          <ThemedText style={styles.webInstruction}>
            3. Build: eas build --profile development --platform ios
          </ThemedText>
          <ThemedText style={styles.webInstruction}>
            4. Start: npx expo start --dev-client
          </ThemedText>
        </View>
        {location && (
          <View style={styles.webLocation}>
            <ThemedText style={styles.webLocationText}>
              📍 Your Location:
            </ThemedText>
            <ThemedText style={styles.webLocationCoords}>
              Lat: {location.coords.latitude.toFixed(6)}
            </ThemedText>
            <ThemedText style={styles.webLocationCoords}>
              Lng: {location.coords.longitude.toFixed(6)}
            </ThemedText>
          </View>
        )}
      </ThemedView>
    );
  }

  const initialRegion = location
    ? {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: DEFAULT_MAP_REGION.latitudeDelta,
        longitudeDelta: DEFAULT_MAP_REGION.longitudeDelta,
      }
    : DEFAULT_MAP_REGION;

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={initialRegion}
        {...MAP_SETTINGS}
        mapType="standard"
      >
        {location && (
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="You are here"
            description="Your current location"
            pinColor="#007AFF"
          />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
  },
  webTitle: {
    marginBottom: 16,
  },
  webMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  webSubtext: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 24,
  },
  webInstructions: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
    width: '100%',
    maxWidth: 500,
  },
  webInstructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  webInstruction: {
    fontSize: 13,
    marginBottom: 6,
    paddingLeft: 8,
  },
  webLocation: {
    marginTop: 16,
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 8,
  },
  webLocationText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  webLocationCoords: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});

