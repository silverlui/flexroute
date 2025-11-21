import { MOCK_WEATHER, WeatherForecast } from '@/constants/MockData';

const API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const fetchWeatherForecast = async (lat: number, lon: number): Promise<WeatherForecast[]> => {
    if (!API_KEY) {
        console.warn('No OpenWeather API key configured, using mock data');
        return MOCK_WEATHER;
    }

    try {
        // Fetch both current weather (for location name) and forecast
        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${API_KEY}`),
            fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=imperial&appid=${API_KEY}`)
        ]);

        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();

        if (!forecastData.list) {
            console.warn('Weather API error (using mock):', forecastData.message);
            return MOCK_WEATHER;
        }

        const locationName = currentData.name || 'Unknown';

        // Create today's weather from current data
        const todayWeather: WeatherForecast = {
            date: 'Today',
            temp: Math.round(currentData.main?.temp || 0),
            condition: mapWeatherCondition(currentData.weather?.[0]?.main || 'Clouds'),
            precipitationChance: Math.round((forecastData.list[0]?.pop || 0) * 100),
            locationName,
        };

        // Filter forecast to get one per day (approx noon), skip today
        const dailyForecasts = forecastData.list
            .filter((item: any) => item.dt_txt.includes('12:00:00'))
            .slice(0, 4) // Get next 4 days
            .map((item: any) => ({
                date: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
                temp: Math.round(item.main.temp),
                condition: mapWeatherCondition(item.weather[0].main),
                precipitationChance: Math.round(item.pop * 100),
                locationName,
            }));

        return [todayWeather, ...dailyForecasts];
    } catch (error) {
        console.error('Error fetching weather (using mock):', error);
        return MOCK_WEATHER;
    }
};

export const fetchCurrentWeather = async (lat: number, lon: number): Promise<WeatherForecast | null> => {
    if (!API_KEY) {
        console.warn('No OpenWeather API key configured, using mock data');
        return MOCK_WEATHER[0];
    }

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
            precipitationChance: 0,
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
