import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import SignInScreen from '../sign-in';

// Mock dependencies
jest.mock('expo-router', () => ({
    useRouter: () => ({
        push: jest.fn(),
        replace: jest.fn(),
    }),
    Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const mockSignInWithEmail = jest.fn();

jest.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        signInWithEmail: mockSignInWithEmail,
        isLoading: false,
    }),
}));

jest.mock('@/constants/Colors', () => ({
    Colors: {
        light: {
            background: '#ffffff',
            text: '#000000',
            primary: '#0000ff',
            surface: '#f0f0f0',
            border: '#cccccc',
        },
        dark: {
            background: '#000000',
            text: '#ffffff',
            primary: '#0000ff',
            surface: '#101010',
            border: '#333333',
        },
    },
}));

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
    default: jest.fn(() => 'light'),
}));

describe('SignInScreen', () => {
    beforeEach(() => {
        mockSignInWithEmail.mockClear();
    });

    it('renders correctly', () => {
        const { getByPlaceholderText, getByText } = render(<SignInScreen />);

        expect(getByText('Welcome Back')).toBeTruthy();
        expect(getByPlaceholderText('you@example.com')).toBeTruthy();
        expect(getByPlaceholderText('Enter your password')).toBeTruthy();
        expect(getByText('Sign In')).toBeTruthy();
    });

    it('handles input changes', () => {
        const { getByPlaceholderText } = render(<SignInScreen />);

        const emailInput = getByPlaceholderText('you@example.com');
        const passwordInput = getByPlaceholderText('Enter your password');

        fireEvent.changeText(emailInput, 'test@example.com');
        fireEvent.changeText(passwordInput, 'password123');

        expect(emailInput.props.value).toBe('test@example.com');
        expect(passwordInput.props.value).toBe('password123');
    });

    it('shows error when fields are empty', () => {
        const { getByText } = render(<SignInScreen />);

        const signInButton = getByText('Sign In');
        fireEvent.press(signInButton);

        expect(getByText('Please enter both email and password')).toBeTruthy();
    });

    it('calls signInWithEmail when Sign In button is pressed', async () => {
        const { getByPlaceholderText, getByText } = render(<SignInScreen />);

        const emailInput = getByPlaceholderText('you@example.com');
        const passwordInput = getByPlaceholderText('Enter your password');

        fireEvent.changeText(emailInput, 'test@example.com');
        fireEvent.changeText(passwordInput, 'password123');

        const signInButton = getByText('Sign In');
        fireEvent.press(signInButton);

        expect(mockSignInWithEmail).toHaveBeenCalledWith('test@example.com', 'password123');
    });
});
