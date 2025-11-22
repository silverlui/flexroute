import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import JobCard from '@/components/JobCard';
import { Job } from '@/constants/MockData';

// Mock Colors
jest.mock('@/constants/Colors', () => ({
    __esModule: true,
    default: {
        primary: '#0000ff',
        surface: '#f0f0f0',
        surfaceHighlight: '#e0e0e0',
        text: '#000000',
        textSecondary: '#666666',
        border: '#cccccc',
        error: '#f44336',
        warning: '#ff9800',
    },
}));

// Mock customers data
jest.mock('@/constants/MockData', () => ({
    MOCK_CUSTOMERS: [
        {
            id: 'cust1',
            name: 'John Smith',
            address: '123 Main St',
            serviceType: 'Pool',
        },
        {
            id: 'cust2',
            name: 'Jane Doe',
            address: '456 Oak Ave',
            serviceType: 'Lawn',
        },
    ],
}));

describe('JobCard', () => {
    const mockJob: Job = {
        id: 'job1',
        customerId: 'cust1',
        date: '2025-01-21',
        time: '9:00 AM',
        predictedDuration: '2h 30m',
        status: 'Scheduled',
        weatherImpact: 'None',
        weatherNote: '',
    };

    it('renders correctly with job data', () => {
        const { getByText } = render(<JobCard job={mockJob} />);

        expect(getByText('John Smith')).toBeTruthy();
        expect(getByText('123 Main St')).toBeTruthy();
        expect(getByText('Pool')).toBeTruthy();
        expect(getByText('9:00 AM • 2h 30m')).toBeTruthy();
    });

    it('displays avatar with first letter of customer name', () => {
        const { getByText } = render(<JobCard job={mockJob} />);

        expect(getByText('J')).toBeTruthy();
    });

    it('shows weather alert for high impact', () => {
        const jobWithWeather: Job = {
            ...mockJob,
            weatherImpact: 'High',
            weatherNote: 'Heavy rain expected',
        };

        const { getByText } = render(<JobCard job={jobWithWeather} />);

        expect(getByText('Weather Alert')).toBeTruthy();
        expect(getByText('Heavy rain expected')).toBeTruthy();
    });

    it('shows weather alert for low impact', () => {
        const jobWithWeather: Job = {
            ...mockJob,
            weatherImpact: 'Low',
            weatherNote: 'Light drizzle possible',
        };

        const { getByText } = render(<JobCard job={jobWithWeather} />);

        expect(getByText('Weather Alert')).toBeTruthy();
        expect(getByText('Light drizzle possible')).toBeTruthy();
    });

    it('does not show weather alert when impact is None', () => {
        const { queryByText } = render(<JobCard job={mockJob} />);

        expect(queryByText('Weather Alert')).toBeNull();
    });

    it('calls onReschedule when reschedule button is pressed', () => {
        const onReschedule = jest.fn();
        const jobWithWeather: Job = {
            ...mockJob,
            weatherImpact: 'High',
            weatherNote: 'Severe storm',
        };

        const { getByText } = render(<JobCard job={jobWithWeather} onReschedule={onReschedule} />);

        const rescheduleButton = getByText('Reschedule');
        fireEvent.press(rescheduleButton);

        expect(onReschedule).toHaveBeenCalled();
    });

    it('does not render reschedule button when onReschedule is not provided', () => {
        const jobWithWeather: Job = {
            ...mockJob,
            weatherImpact: 'High',
            weatherNote: 'Severe storm',
        };

        const { queryByText } = render(<JobCard job={jobWithWeather} />);

        expect(queryByText('Reschedule')).toBeNull();
    });

    it('returns null when customer is not found', () => {
        const invalidJob: Job = {
            ...mockJob,
            customerId: 'invalid-id',
        };

        const { toJSON } = render(<JobCard job={invalidJob} />);

        // Component should return null, so toJSON should also be null
        expect(toJSON()).toBeNull();
    });
});
