/**
 * Google Maps Platform Configuration
 * 
 * This file contains configuration for Google Maps Platform integration.
 * The API key is used for accessing location-based services including:
 * - Maps display
 * - Geocoding (address to coordinates)
 * - Reverse geocoding (coordinates to address)
 * - Directions/Routes calculation
 * - Place search
 * - Distance Matrix
 */

export const GOOGLE_MAPS_CONFIG = {
  // Google Maps Platform API Key
  apiKey: 'AIzaSyD_h_rm9kAs42zlEE1m9sCZ1TBz6D14yIE',
} as const;

/**
 * Amazon Location Services Configuration (Legacy)
 * 
 * Kept for reference - currently using Google Maps Platform
 */
export const AMAZON_LOCATION_CONFIG = {
  // Amazon Location Services API Key
  apiKey: 'v1.public.eyJqdGkiOiJmMDU3YjViYi00Y2I1LTQ1MTUtOTA4Mi01NjU2MzQyYjQ4YjUifVgwziHGpxsn_qO7gTsR6UuBz_vOqgYSEgpYbGjmfKdfc7EWsvW2cWnah6_g1hkFZI0PjXqCNd4Wt1RBxTVjOwnCk1v2nkOuLoR6S3CmmNI-iiewxpgn85HpvaKg6JYMJANheQwjUrdqe40VTl9FwXyur6YeO1oSHF7XabZ_xxvUouG8dZSgWIuIFQbG4RsyC-1XzAnGeTIiZYHmKvLz16E1sCYVfi1wJkWrij9q3kMLUuAS1LyxuGrvSbBVGHcHU6XpgHQnx7dvBCqQpGwFCBbnwnBSn3i6j-DagYDzHVBkWQGxLA28j8ReG6ZHDN68iYRnQ0_Ic35TMltDgAw0sv0.ZWU0ZWIzMTktMWRhNi00Mzg0LTllMzYtNzlmMDU3MjRmYTkx',
  
  // AWS Region
  region: 'us-east-1',
  
  // API Endpoints
  endpoints: {
    maps: 'https://maps.geo.us-east-1.amazonaws.com',
    places: 'https://places.geo.us-east-1.amazonaws.com',
    routes: 'https://routes.geo.us-east-1.amazonaws.com',
  },
  
  // Resource Names (update these if you have custom resources)
  resources: {
    mapStyle: 'FlexRouteMapStyle',
    placeIndex: 'FlexRoutePlaceIndex',
    routeCalculator: 'FlexRouteCalculator',
  },
} as const;

/**
 * Default map configuration
 */
export const DEFAULT_MAP_REGION = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

/**
 * Map display settings
 */
export const MAP_SETTINGS = {
  showsUserLocation: true,
  showsMyLocationButton: true,
  showsCompass: true,
  showsScale: true,
  loadingEnabled: true,
} as const;

