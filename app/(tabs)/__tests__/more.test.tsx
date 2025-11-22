import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { Alert, Linking } from 'react-native';
import MoreScreen from '../more';

// Mock Alert and Linking
jest.spyOn(Alert, 'alert');
jest.spyOn(Linking, 'openURL');

const mockSignOut = jest.fn();
const mockUser = {
    id: 'user1',
    email: 'test@example.com',
    user_metadata: {
        first_name: 'John',
        last_name: 'Doe',
    },
};

jest.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        user: mockUser,
        signOut: mockSignOut,
    }),
}));

jest.mock('@/constants/Colors', () => ({
    Colors: {
        light: {
            background: '#ffffff',
            text: '#000000',
            primary: '#0000ff',
            secondary: '#00ff00',
            accent: '#ff0000',
            surface: '#f0f0f0',
            border: '#cccccc',
            textSecondary: '#666666',
            surfaceHighlight: '#e0e0e0',
            success: '#4caf50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196f3',
        },
        dark: {
            background: '#000000',
            text: '#ffffff',
            primary: '#0000ff',
            secondary: '#00ff00',
            accent: '#ff0000',
            surface: '#101010',
            border: '#333333',
            textSecondary: '#999999',
            surfaceHighlight: '#222222',
            success: '#4caf50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196f3',
        },
    },
}));

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
    default: jest.fn(() => 'light'),
}));

describe('MoreScreen', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders correctly', () => {
        const { getByText } = render(<MoreScreen />);

        expect(getByText('More')).toBeTruthy();
        expect(getByText('Business')).toBeTruthy();
    });

    it('displays menu items', () => {
        const { getByText } = render(<MoreScreen />);

        // Business section
        expect(getByText('Business Settings')).toBeTruthy();
        expect(getByText('Team Members')).toBeTruthy();
        expect(getByText('Services')).toBeTruthy();
        expect(getByText('Billing & Subscription')).toBeTruthy();

        // Data section
        expect(getByText('Data & Analytics')).toBeTruthy();
        expect(getByText('Reports')).toBeTruthy();
        expect(getByText('Export Data')).toBeTruthy();
    });

    it('shows alert when Business Settings is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const businessButton = getByText('Business Settings');
        fireEvent.press(businessButton);

        expect(Alert.alert).toHaveBeenCalledWith('Business Settings', 'Configure your business details');
    });

    it('shows alert when Team Members is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const teamButton = getByText('Team Members');
        fireEvent.press(teamButton);

        expect(Alert.alert).toHaveBeenCalledWith('Team', 'Manage your team members');
    });

    it('shows alert when Services is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const servicesButton = getByText('Services');
        fireEvent.press(servicesButton);

        expect(Alert.alert).toHaveBeenCalledWith('Services', 'Manage your service offerings');
    });

    it('shows alert when Billing & Subscription is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const billingButton = getByText('Billing & Subscription');
        fireEvent.press(billingButton);

        expect(Alert.alert).toHaveBeenCalledWith('Billing', 'View billing and subscription details');
    });

    it('shows alert when Reports is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const reportsButton = getByText('Reports');
        fireEvent.press(reportsButton);

        expect(Alert.alert).toHaveBeenCalledWith('Reports', 'View business reports and analytics');
    });

    it('shows alert when Export Data is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const exportButton = getByText('Export Data');
        fireEvent.press(exportButton);

        expect(Alert.alert).toHaveBeenCalledWith('Export Data', 'Export your customer and job data');
    });

    it('opens help URL when Help Center is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const helpButton = getByText('Help Center');
        fireEvent.press(helpButton);

        expect(Linking.openURL).toHaveBeenCalledWith('https://help.flexroute.app');
    });

    it('opens mail client when Send Feedback is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const feedbackButton = getByText('Send Feedback');
        fireEvent.press(feedbackButton);

        expect(Linking.openURL).toHaveBeenCalledWith('mailto:feedback@flexroute.app?subject=FlexRoute Feedback');
    });

    it('opens privacy URL when Privacy Policy is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const privacyButton = getByText('Privacy Policy');
        fireEvent.press(privacyButton);

        expect(Linking.openURL).toHaveBeenCalledWith('https://flexroute.app/privacy');
    });

    it('opens terms URL when Terms of Service is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const termsButton = getByText('Terms of Service');
        fireEvent.press(termsButton);

        expect(Linking.openURL).toHaveBeenCalledWith('https://flexroute.app/terms');
    });

    it('shows logout confirmation when Log Out is pressed', () => {
        const { getByText } = render(<MoreScreen />);

        const logoutButton = getByText('Log Out');
        fireEvent.press(logoutButton);

        expect(Alert.alert).toHaveBeenCalledWith(
            'Log Out',
            'Are you sure you want to log out?',
            expect.any(Array)
        );
    });

    it('displays preferences section with toggles', () => {
        const { getByText } = render(<MoreScreen />);

        // Preferences section
        expect(getByText('Preferences')).toBeTruthy();
        expect(getByText('Push Notifications')).toBeTruthy();
        expect(getByText('Location Services')).toBeTruthy();
        expect(getByText('Weather Alerts')).toBeTruthy();
    });

    it('displays support section', () => {
        const { getByText } = render(<MoreScreen />);

        expect(getByText('Support')).toBeTruthy();
        expect(getByText('Help Center')).toBeTruthy();
        expect(getByText('Send Feedback')).toBeTruthy();
        expect(getByText('Privacy Policy')).toBeTruthy();
        expect(getByText('Terms of Service')).toBeTruthy();
    });
});
