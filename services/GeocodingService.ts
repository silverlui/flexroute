const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

interface GeocodingResult {
    latitude: number;
    longitude: number;
}

const geocodeWithNominatim = async (address: string): Promise<GeocodingResult | null> => {
    try {
        console.log('Attempting geocoding with Nominatim for:', address);
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`,
            {
                headers: {
                    'User-Agent': 'FlexRoute/1.0'
                }
            }
        );
        const data = await response.json();
        if (data && data.length > 0) {
            return {
                latitude: parseFloat(data[0].lat),
                longitude: parseFloat(data[0].lon)
            };
        }
        console.warn('Nominatim returned no results');
    } catch (error) {
        console.warn('Nominatim geocoding failed:', error);
    }
    return null;
};

export const geocodeAddress = async (address: string): Promise<GeocodingResult | null> => {
    console.warn('GeocodingService: geocodeAddress called for:', address);
    // Try Google Maps first if key is available
    if (GOOGLE_API_KEY) {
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
                console.warn('Google Maps Geocoding failed:', data.status, data.error_message);
            }
        } catch (error) {
            console.error('Google Maps Geocoding network error:', error);
        }
    } else {
        console.log('No Google Maps API key configured, skipping Google Geocoding');
    }

    // Fallback to Nominatim
    const nominatimResult = await geocodeWithNominatim(address);
    if (nominatimResult) {
        return nominatimResult;
    }

    console.warn('All geocoding services failed, using random coordinates');
    // Return random coordinates near Cape Coral as fallback
    return {
        latitude: 26.6100 + (Math.random() - 0.5) * 0.06,
        longitude: -81.9700 + (Math.random() - 0.5) * 0.06,
    };
};
