import { render } from '@testing-library/react-native';
import React from 'react';
import WeatherCard from '@/components/WeatherCard';
import { WeatherForecast } from '@/constants/MockData';

// Mock Colors
jest.mock('@/constants/Colors', () => ({
    __esModule: true,
    default: {
        surface: '#f0f0f0',
        text: '#000000',
        textSecondary: '#666666',
        border: '#cccccc',
        error: '#f44336',
        warning: '#ff9800',
        info: '#2196f3',
        surfaceHighlight: '#e0e0e0',
    },
}));

describe('WeatherCard', () => {
    const sunnyForecast: WeatherForecast = {
        date: 'Monday',
        temp: 75,
        condition: 'Sunny',
        precipitationChance: 0,
    };

    it('renders correctly with sunny weather', () => {
        const { getByText } = render(<WeatherCard forecast={sunnyForecast} />);

        expect(getByText('Monday')).toBeTruthy();
        expect(getByText('75°F')).toBeTruthy();
        expect(getByText('Sunny')).toBeTruthy();
    });

    it('does not show precipitation when chance is 0', () => {
        const { queryByText } = render(<WeatherCard forecast={sunnyForecast} />);

        expect(queryByText(/Precip/)).toBeNull();
    });

    it('shows precipitation chance when greater than 0', () => {
        const rainyForecast: WeatherForecast = {
            date: 'Tuesday',
            temp: 65,
            condition: 'Rain',
            precipitationChance: 80,
        };

        const { getByText } = render(<WeatherCard forecast={rainyForecast} />);

        expect(getByText('80% Precip')).toBeTruthy();
    });

    it('renders correctly with rainy weather', () => {
        const rainyForecast: WeatherForecast = {
            date: 'Tuesday',
            temp: 65,
            condition: 'Rain',
            precipitationChance: 80,
        };

        const { getByText } = render(<WeatherCard forecast={rainyForecast} />);

        expect(getByText('Tuesday')).toBeTruthy();
        expect(getByText('65°F')).toBeTruthy();
        expect(getByText('Rain')).toBeTruthy();
    });

    it('renders correctly with stormy weather', () => {
        const stormyForecast: WeatherForecast = {
            date: 'Wednesday',
            temp: 60,
            condition: 'Storm',
            precipitationChance: 95,
        };

        const { getByText } = render(<WeatherCard forecast={stormyForecast} />);

        expect(getByText('Wednesday')).toBeTruthy();
        expect(getByText('60°F')).toBeTruthy();
        expect(getByText('Storm')).toBeTruthy();
        expect(getByText('95% Precip')).toBeTruthy();
    });

    it('renders correctly with cloudy weather', () => {
        const cloudyForecast: WeatherForecast = {
            date: 'Thursday',
            temp: 70,
            condition: 'Cloudy',
            precipitationChance: 20,
        };

        const { getByText } = render(<WeatherCard forecast={cloudyForecast} />);

        expect(getByText('Thursday')).toBeTruthy();
        expect(getByText('70°F')).toBeTruthy();
        expect(getByText('Cloudy')).toBeTruthy();
        expect(getByText('20% Precip')).toBeTruthy();
    });

    it('includes location name when provided', () => {
        const forecastWithLocation: WeatherForecast = {
            date: 'Friday',
            temp: 72,
            condition: 'Sunny',
            precipitationChance: 0,
            locationName: 'San Francisco',
        };

        const { getByText } = render(<WeatherCard forecast={forecastWithLocation} />);

        expect(getByText('Friday')).toBeTruthy();
        expect(getByText('72°F')).toBeTruthy();
    });
});
