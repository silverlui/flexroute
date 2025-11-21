const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

interface GeocodingResult {
    latitude: number;
    longitude: number;
}

export const geocodeAddress = async (address: string): Promise<GeocodingResult | null> => {
    if (!GOOGLE_API_KEY) {
        console.warn('No Google Maps API key configured, using random coordinates');
        // Return random coordinates near Cape Coral as fallback
        return {
            latitude: 26.6100 + (Math.random() - 0.5) * 0.06,
            longitude: -81.9700 + (Math.random() - 0.5) * 0.06,
        };
    }

    try {
        const encodedAddress = encodeURIComponent(address);
        const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${GOOGLE_API_KEY}`
        );

        const data = await response.json();

        if (data.status === 'OK' && data.results.length > 0) {
            const location = data.results[0].geometry.location;
            return {
                latitude: location.lat,
                longitude: location.lng,
            };
        } else {
            console.warn('Geocoding failed:', data.status);
            // Return random coordinates near Cape Coral as fallback
            return {
                latitude: 26.6100 + (Math.random() - 0.5) * 0.06,
                longitude: -81.9700 + (Math.random() - 0.5) * 0.06,
            };
        }
    } catch (error) {
        console.error('Geocoding error:', error);
        // Return random coordinates near Cape Coral as fallback
        return {
            latitude: 26.6100 + (Math.random() - 0.5) * 0.06,
            longitude: -81.9700 + (Math.random() - 0.5) * 0.06,
        };
    }
};
