import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Alert } from 'react-native';
import SignUpScreen from '../sign-up';

// Mock Alert
jest.spyOn(Alert, 'alert');

const mockSignUpWithEmail = jest.fn();
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
    useRouter: () => ({
        push: jest.fn(),
        replace: mockReplace,
        back: jest.fn(),
    }),
    router: {
        push: jest.fn(),
        replace: mockReplace,
        back: jest.fn(),
    },
}));

jest.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        signUpWithEmail: mockSignUpWithEmail,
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

describe('SignUpScreen', () => {
    beforeEach(() => {
        mockSignUpWithEmail.mockClear();
        mockReplace.mockClear();
        jest.clearAllMocks();
    });

    it('renders correctly', () => {
        const { getByPlaceholderText, getAllByText } = render(<SignUpScreen />);

        const createAccountTexts = getAllByText('Create Account');
        expect(createAccountTexts.length).toBeGreaterThan(0);
        expect(getByPlaceholderText('John')).toBeTruthy();
        expect(getByPlaceholderText('Doe')).toBeTruthy();
        expect(getByPlaceholderText('you@example.com')).toBeTruthy();
        expect(getByPlaceholderText('At least 6 characters')).toBeTruthy();
        expect(getByPlaceholderText('Re-enter your password')).toBeTruthy();
    });

    it('handles input changes', () => {
        const { getByPlaceholderText } = render(<SignUpScreen />);

        const firstNameInput = getByPlaceholderText('John');
        const lastNameInput = getByPlaceholderText('Doe');
        const emailInput = getByPlaceholderText('you@example.com');
        const passwordInput = getByPlaceholderText('At least 6 characters');
        const confirmPasswordInput = getByPlaceholderText('Re-enter your password');

        fireEvent.changeText(firstNameInput, 'Jane');
        fireEvent.changeText(lastNameInput, 'Smith');
        fireEvent.changeText(emailInput, 'jane@example.com');
        fireEvent.changeText(passwordInput, 'password123');
        fireEvent.changeText(confirmPasswordInput, 'password123');

        expect(firstNameInput.props.value).toBe('Jane');
        expect(lastNameInput.props.value).toBe('Smith');
        expect(emailInput.props.value).toBe('jane@example.com');
        expect(passwordInput.props.value).toBe('password123');
        expect(confirmPasswordInput.props.value).toBe('password123');
    });

    it('shows error when fields are empty', () => {
        const { getAllByText, getByText } = render(<SignUpScreen />);

        const signUpButtons = getAllByText('Create Account');
        // The button is typically the last one (after the header title)
        const signUpButton = signUpButtons[signUpButtons.length - 1];
        fireEvent.press(signUpButton);

        expect(getByText('Please fill in all fields')).toBeTruthy();
    });

    it('shows error when passwords do not match', () => {
        const { getByPlaceholderText, getAllByText, getByText } = render(<SignUpScreen />);

        fireEvent.changeText(getByPlaceholderText('John'), 'Jane');
        fireEvent.changeText(getByPlaceholderText('Doe'), 'Smith');
        fireEvent.changeText(getByPlaceholderText('you@example.com'), 'jane@example.com');
        fireEvent.changeText(getByPlaceholderText('At least 6 characters'), 'password123');
        fireEvent.changeText(getByPlaceholderText('Re-enter your password'), 'password456');

        const signUpButtons = getAllByText('Create Account');
        const signUpButton = signUpButtons[signUpButtons.length - 1];
        fireEvent.press(signUpButton);

        expect(getByText('Passwords do not match')).toBeTruthy();
    });

    it('shows error when password is too short', () => {
        const { getByPlaceholderText, getAllByText, getByText } = render(<SignUpScreen />);

        fireEvent.changeText(getByPlaceholderText('John'), 'Jane');
        fireEvent.changeText(getByPlaceholderText('Doe'), 'Smith');
        fireEvent.changeText(getByPlaceholderText('you@example.com'), 'jane@example.com');
        fireEvent.changeText(getByPlaceholderText('At least 6 characters'), '12345');
        fireEvent.changeText(getByPlaceholderText('Re-enter your password'), '12345');

        const signUpButtons = getAllByText('Create Account');
        const signUpButton = signUpButtons[signUpButtons.length - 1];
        fireEvent.press(signUpButton);

        expect(getByText('Password must be at least 6 characters')).toBeTruthy();
    });

    it('calls signUpWithEmail with correct parameters', async () => {
        mockSignUpWithEmail.mockResolvedValue({ needsEmailConfirmation: false });

        const { getByPlaceholderText, getAllByText } = render(<SignUpScreen />);

        fireEvent.changeText(getByPlaceholderText('John'), 'Jane');
        fireEvent.changeText(getByPlaceholderText('Doe'), 'Smith');
        fireEvent.changeText(getByPlaceholderText('you@example.com'), 'jane@example.com');
        fireEvent.changeText(getByPlaceholderText('At least 6 characters'), 'password123');
        fireEvent.changeText(getByPlaceholderText('Re-enter your password'), 'password123');

        const signUpButtons = getAllByText('Create Account');
        const signUpButton = signUpButtons[signUpButtons.length - 1];
        fireEvent.press(signUpButton);

        await waitFor(() => {
            expect(mockSignUpWithEmail).toHaveBeenCalledWith('jane@example.com', 'password123', {
                first_name: 'Jane',
                last_name: 'Smith',
            });
        });
    });

    it('shows alert when email confirmation is needed', async () => {
        mockSignUpWithEmail.mockResolvedValue({ needsEmailConfirmation: true });

        const { getByPlaceholderText, getAllByText } = render(<SignUpScreen />);

        fireEvent.changeText(getByPlaceholderText('John'), 'Jane');
        fireEvent.changeText(getByPlaceholderText('Doe'), 'Smith');
        fireEvent.changeText(getByPlaceholderText('you@example.com'), 'jane@example.com');
        fireEvent.changeText(getByPlaceholderText('At least 6 characters'), 'password123');
        fireEvent.changeText(getByPlaceholderText('Re-enter your password'), 'password123');

        const signUpButtons = getAllByText('Create Account');
        const signUpButton = signUpButtons[signUpButtons.length - 1];
        fireEvent.press(signUpButton);

        await waitFor(() => {
            expect(Alert.alert).toHaveBeenCalledWith(
                'Check Your Email',
                expect.any(String),
                expect.any(Array)
            );
        });
    });
});
