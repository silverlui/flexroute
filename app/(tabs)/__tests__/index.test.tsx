import { render, waitFor } from '@testing-library/react-native';
import React from 'react';
import ScheduleScreen from '../index';

// Mock dependencies
const mockPush = jest.fn();

jest.mock('expo-router', () => ({
    useRouter: () => ({
        push: mockPush,
        replace: jest.fn(),
    }),
}));

const mockGetJobsByDate = jest.fn();
const mockGetCustomerById = jest.fn();

jest.mock('@/context/JobsContext', () => ({
    useJobs: () => ({
        getJobsByDate: mockGetJobsByDate,
        setNavigateToJobId: jest.fn(),
        customers: [],
        getCustomerById: mockGetCustomerById,
    }),
}));

jest.mock('@/hooks/useUserLocation', () => ({
    useUserLocation: () => ({
        location: { lat: 37.7749, lon: -122.4194 },
        errorMsg: null,
    }),
}));

jest.mock('@/services/WeatherService', () => ({
    fetchWeatherForecast: jest.fn(() => Promise.resolve([{
        date: 'Today',
        temp: 72,
        condition: 'Sunny',
        precipitationChance: 0,
        locationName: 'San Francisco'
    }])),
}));

jest.mock('@/services/GeminiService', () => ({
    analyzeRouteForReschedule: jest.fn(() => Promise.resolve({
        summary: 'No weather issues',
        rescheduleJobs: []
    })),
}));

jest.mock('@/constants/MockData', () => ({
    CURRENT_USER: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com'
    },
    MOCK_WEATHER: [{
        date: 'Today',
        temp: 72,
        condition: 'Sunny',
        precipitationChance: 0,
        locationName: 'San Francisco'
    }]
}));

jest.mock('@/constants/Colors', () => ({
    Colors: {
        light: {
            background: '#ffffff',
            text: '#000000',
            primary: '#0000ff',
            surface: '#f0f0f0',
            border: '#cccccc',
            textSecondary: '#666666',
            warning: '#ff9800',
            success: '#4caf50',
            error: '#f44336',
            info: '#2196f3',
            surfaceHighlight: '#e0e0e0',
        },
        dark: {
            background: '#000000',
            text: '#ffffff',
            primary: '#0000ff',
            surface: '#101010',
            border: '#333333',
            textSecondary: '#999999',
            warning: '#ff9800',
            success: '#4caf50',
            error: '#f44336',
            info: '#2196f3',
            surfaceHighlight: '#222222',
        },
    },
}));

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
    default: jest.fn(() => 'light'),
}));

describe('ScheduleScreen', () => {
    beforeEach(() => {
        mockGetJobsByDate.mockReturnValue([]);
        mockGetCustomerById.mockReturnValue(null);
    });

    it('renders correctly with greeting', async () => {
        const { getByText } = render(<ScheduleScreen />);

        await waitFor(() => {
            expect(getByText(/Good/)).toBeTruthy(); // Matches "Good morning", "Good afternoon", etc.
        });
    });

    it('displays empty state when no jobs', async () => {
        mockGetJobsByDate.mockReturnValue([]);
        const { getByText } = render(<ScheduleScreen />);

        await waitFor(() => {
            expect(getByText('No jobs scheduled')).toBeTruthy();
            expect(getByText('Enjoy your day off!')).toBeTruthy();
        });
    });

    it('displays stats correctly', async () => {
        const { getByText } = render(<ScheduleScreen />);

        await waitFor(() => {
            expect(getByText('Jobs')).toBeTruthy();
            expect(getByText('Done')).toBeTruthy();
            expect(getByText('Remaining')).toBeTruthy();
        });
    });

    it('displays weather section', async () => {
        const { getByText } = render(<ScheduleScreen />);

        await waitFor(() => {
            expect(getByText('72°')).toBeTruthy();
            expect(getByText('Sunny')).toBeTruthy();
        });
    });
});
