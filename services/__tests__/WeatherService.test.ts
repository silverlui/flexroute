import { fetchWeatherForecast, fetchCurrentWeather } from '@/services/WeatherService';

// Mock the fetch function
global.fetch = jest.fn();

// Mock MOCK_WEATHER
jest.mock('@/constants/MockData', () => ({
    MOCK_WEATHER: [
        {
            date: 'Today',
            temp: 72,
            condition: 'Sunny',
            precipitationChance: 0,
            locationName: 'Mock City',
        },
    ],
}));

// Save original env
const originalEnv = process.env;

describe('WeatherService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Reset process.env to a fresh object each test
        process.env = { ...originalEnv };
        delete process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
    });

    afterAll(() => {
        // Restore original env
        process.env = originalEnv;
    });

    describe('fetchWeatherForecast', () => {
        it('returns mock data when no API key is configured', async () => {
            const result = await fetchWeatherForecast(37.7749, -122.4194);

            expect(result).toHaveLength(1);
            expect(result[0].locationName).toBe('Mock City');
        });

        it('returns weather forecast data with correct structure', async () => {
            const result = await fetchWeatherForecast(37.7749, -122.4194);

            expect(result.length).toBeGreaterThan(0);
            expect(result[0]).toHaveProperty('date');
            expect(result[0]).toHaveProperty('temp');
            expect(result[0]).toHaveProperty('condition');
            expect(result[0]).toHaveProperty('precipitationChance');
            expect(typeof result[0].temp).toBe('number');
            expect(typeof result[0].precipitationChance).toBe('number');
        });

        it('returns mock data when API call fails', async () => {
            process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY = 'test-api-key';

            (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

            const result = await fetchWeatherForecast(37.7749, -122.4194);

            expect(result).toHaveLength(1);
            expect(result[0].locationName).toBe('Mock City');
        });

        it('returns mock data when API response is invalid', async () => {
            process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY = 'test-api-key';

            (global.fetch as jest.Mock).mockResolvedValue({
                json: async () => ({ message: 'Invalid API key' }),
            });

            const result = await fetchWeatherForecast(37.7749, -122.4194);

            expect(result).toHaveLength(1);
            expect(result[0].locationName).toBe('Mock City');
        });

        it('returns valid weather conditions', async () => {
            const result = await fetchWeatherForecast(37.7749, -122.4194);

            const validConditions = ['Sunny', 'Cloudy', 'Rain', 'Storm'];
            result.forEach(forecast => {
                expect(validConditions).toContain(forecast.condition);
            });
        });
    });

    describe('fetchCurrentWeather', () => {
        it('returns mock data when no API key is configured', async () => {
            const result = await fetchCurrentWeather(37.7749, -122.4194);

            expect(result).not.toBeNull();
            expect(result?.locationName).toBe('Mock City');
        });

        it('returns current weather with correct structure', async () => {
            const result = await fetchCurrentWeather(34.0522, -118.2437);

            expect(result).not.toBeNull();
            expect(result).toHaveProperty('date');
            expect(result).toHaveProperty('temp');
            expect(result).toHaveProperty('condition');
            expect(result).toHaveProperty('precipitationChance');
            expect(typeof result?.temp).toBe('number');
        });

        it('returns mock data when API call fails', async () => {
            process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY = 'test-api-key';

            (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

            const result = await fetchCurrentWeather(37.7749, -122.4194);

            expect(result).not.toBeNull();
            expect(result?.locationName).toBe('Mock City');
        });
    });
});
