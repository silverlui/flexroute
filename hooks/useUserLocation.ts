import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

export const useUserLocation = () => {
    const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setLocation({
                lat: location.coords.latitude,
                lon: location.coords.longitude,
            });
        })();
    }, []);

    return { location, errorMsg };
};
