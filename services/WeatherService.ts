import { MOCK_WEATHER, WeatherForecast } from '@/constants/MockData';

const API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Default location (e.g., New York) for demo purposes if no location provided
const DEFAULT_LAT = 40.7128;
const DEFAULT_LON = -74.0060;

export const fetchWeatherForecast = async (lat = DEFAULT_LAT, lon = DEFAULT_LON): Promise<WeatherForecast[]> => {
    try {
        const response = await fetch(
            `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=imperial&appid=${API_KEY}`
        );
        const data = await response.json();

        if (!data.list) {
            console.warn('Weather API error (using mock):', data.message);
            return MOCK_WEATHER;
        }

        // Filter to get one forecast per day (approx noon)
        const dailyForecasts = data.list.filter((item: any) => item.dt_txt.includes('12:00:00'));

        return dailyForecasts.map((item: any) => ({
            date: new Date(item.dt * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            temp: Math.round(item.main.temp),
            condition: mapWeatherCondition(item.weather[0].main),
            precipitationChance: Math.round(item.pop * 100),
        }));
    } catch (error) {
        console.error('Error fetching weather (using mock):', error);
        return MOCK_WEATHER;
    }
};

export const fetchCurrentWeather = async (lat = DEFAULT_LAT, lon = DEFAULT_LON): Promise<WeatherForecast | null> => {
    try {
        const response = await fetch(
            `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${API_KEY}`
        );
        const data = await response.json();

        if (!data.main) {
            console.warn('Current weather API error (using mock):', data.message);
            return MOCK_WEATHER[0];
        }

        return {
            date: 'Today',
            temp: Math.round(data.main.temp),
            condition: mapWeatherCondition(data.weather[0].main),
            precipitationChance: 0, // Current weather endpoint doesn't always have pop
            locationName: data.name,
        };
    } catch (error) {
        console.error('Error fetching weather (using mock):', error);
        return MOCK_WEATHER[0];
    }
};

const mapWeatherCondition = (apiCondition: string): 'Sunny' | 'Cloudy' | 'Rain' | 'Storm' => {
    switch (apiCondition) {
        case 'Clear': return 'Sunny';
        case 'Clouds': return 'Cloudy';
        case 'Rain':
        case 'Drizzle': return 'Rain';
        case 'Thunderstorm': return 'Storm';
        default: return 'Cloudy';
    }
};
