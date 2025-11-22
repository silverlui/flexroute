import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import CustomersScreen from '../customers';

const mockPush = jest.fn();
const mockSetNavigateToJobId = jest.fn();
const mockUpdateCustomer = jest.fn();
const mockAddCustomer = jest.fn();

jest.mock('expo-router', () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}));

const mockCustomers = [
    {
        id: 'cust1',
        name: 'John Smith',
        address: '123 Main St',
        latitude: 26.6100,
        longitude: -81.9700,
        serviceType: 'Pool',
        status: 'Active',
        lastServiceDate: '2025-01-15',
        nextServiceDate: '2025-01-22',
        notes: 'Regular customer',
    },
    {
        id: 'cust2',
        name: 'Jane Doe',
        address: '456 Oak Ave',
        latitude: 26.6150,
        longitude: -81.9750,
        serviceType: 'Lawn',
        status: 'Active',
        lastServiceDate: '2025-01-18',
        nextServiceDate: '2025-01-25',
        notes: '',
    },
];

jest.mock('@/context/JobsContext', () => ({
    useJobs: () => ({
        setNavigateToJobId: mockSetNavigateToJobId,
        customers: mockCustomers,
        updateCustomer: mockUpdateCustomer,
        addCustomer: mockAddCustomer,
    }),
}));

jest.mock('@/services/GeocodingService', () => ({
    geocodeAddress: jest.fn(() => Promise.resolve({ latitude: 26.6100, longitude: -81.9700 })),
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
            surfaceHighlight: '#e0e0e0',
        },
        dark: {
            background: '#000000',
            text: '#ffffff',
            primary: '#0000ff',
            surface: '#101010',
            border: '#333333',
            textSecondary: '#999999',
            surfaceHighlight: '#222222',
        },
    },
}));

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
    default: jest.fn(() => 'light'),
}));

// Mock the modal components
jest.mock('@/components/CustomerDetailsModal', () => {
    return function MockCustomerDetailsModal() {
        return null;
    };
});

jest.mock('@/components/CustomerFormModal', () => {
    return function MockCustomerFormModal() {
        return null;
    };
});

jest.mock('@/components/ScheduleJobModal', () => {
    return function MockScheduleJobModal() {
        return null;
    };
});

describe('CustomersScreen', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders correctly with customer list', () => {
        const { getByText, getByPlaceholderText } = render(<CustomersScreen />);

        expect(getByPlaceholderText('Search customers...')).toBeTruthy();
        expect(getByText('John Smith')).toBeTruthy();
        expect(getByText('Jane Doe')).toBeTruthy();
    });

    it('displays customer details', () => {
        const { getByText } = render(<CustomersScreen />);

        expect(getByText('123 Main St')).toBeTruthy();
        expect(getByText('456 Oak Ave')).toBeTruthy();
        expect(getByText('Pool')).toBeTruthy();
        expect(getByText('Lawn')).toBeTruthy();
    });

    it('filters customers based on search query', () => {
        const { getByPlaceholderText, getByText, queryByText } = render(<CustomersScreen />);

        const searchInput = getByPlaceholderText('Search customers...');
        fireEvent.changeText(searchInput, 'John');

        expect(getByText('John Smith')).toBeTruthy();
        expect(queryByText('Jane Doe')).toBeNull();
    });

    it('filters customers by address', () => {
        const { getByPlaceholderText, getByText, queryByText } = render(<CustomersScreen />);

        const searchInput = getByPlaceholderText('Search customers...');
        fireEvent.changeText(searchInput, 'Oak Ave');

        expect(queryByText('John Smith')).toBeNull();
        expect(getByText('Jane Doe')).toBeTruthy();
    });

    it('filters customers by service type', () => {
        const { getByPlaceholderText, getByText, queryByText } = render(<CustomersScreen />);

        const searchInput = getByPlaceholderText('Search customers...');
        fireEvent.changeText(searchInput, 'Pool');

        expect(getByText('John Smith')).toBeTruthy();
        expect(queryByText('Jane Doe')).toBeNull();
    });

    it('shows all customers when search is cleared', () => {
        const { getByPlaceholderText, getByText } = render(<CustomersScreen />);

        const searchInput = getByPlaceholderText('Search customers...');

        fireEvent.changeText(searchInput, 'John');
        fireEvent.changeText(searchInput, '');

        expect(getByText('John Smith')).toBeTruthy();
        expect(getByText('Jane Doe')).toBeTruthy();
    });

    it('displays customer count', () => {
        const { getByText } = render(<CustomersScreen />);

        expect(getByText('Customers')).toBeTruthy();
    });
});
