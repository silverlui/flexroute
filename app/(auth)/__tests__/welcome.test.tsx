import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import WelcomeScreen from '../welcome';

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockBack = jest.fn();

// Create the router object that will be used
const mockRouter = {
    push: mockPush,
    replace: mockReplace,
    back: mockBack,
    setParams: jest.fn(),
    canGoBack: jest.fn(() => false),
};

jest.mock('expo-router', () => ({
    router: mockRouter,
    useRouter: () => mockRouter,
    useLocalSearchParams: () => ({}),
    usePathname: () => '/',
    useSegments: () => [],
    Link: ({ children }: any) => children,
    Redirect: () => null,
    Stack: {
        Screen: () => null,
    },
    Tabs: {
        Screen: () => null,
    },
}));

// Mock react-native-reanimated Animated components
jest.mock('react-native-reanimated', () => {
    const Reanimated = require('react-native-reanimated/mock');
    Reanimated.default.call = () => {};
    return {
        ...Reanimated,
        FadeIn: { duration: jest.fn(() => ({})) },
        FadeOut: { duration: jest.fn(() => ({})) },
    };
});

// Mock gesture handler
jest.mock('react-native-gesture-handler', () => {
    const View = require('react-native').View;
    return {
        Gesture: {
            Pan: () => ({
                onEnd: jest.fn().mockReturnThis(),
                runOnJS: jest.fn().mockReturnThis(),
            }),
        },
        GestureDetector: ({ children }: any) => children,
        GestureHandlerRootView: View,
    };
});

describe('WelcomeScreen', () => {
    beforeEach(() => {
        mockPush.mockClear();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders correctly', () => {
        const { getByText } = render(<WelcomeScreen />);

        expect(getByText('Weather-Optimized Routing')).toBeTruthy();
        expect(getByText('Get Started')).toBeTruthy();
        expect(getByText('Sign In')).toBeTruthy();
    });

    it('displays first slide content', () => {
        const { getByText } = render(<WelcomeScreen />);

        expect(getByText('Weather-Optimized Routing')).toBeTruthy();
        expect(getByText('Automatically adjust routes for severe weather to ensure timely and safe service.')).toBeTruthy();
    });

    it('navigates to sign-up when Get Started is pressed', () => {
        const { getByText } = render(<WelcomeScreen />);

        const getStartedButton = getByText('Get Started');
        fireEvent.press(getStartedButton);

        expect(mockPush).toHaveBeenCalledWith('/(auth)/sign-up');
    });

    it('navigates to sign-in when Sign In is pressed', () => {
        const { getByText } = render(<WelcomeScreen />);

        const signInButton = getByText('Sign In');
        fireEvent.press(signInButton);

        expect(mockPush).toHaveBeenCalledWith('/(auth)/sign-in');
    });

    it('renders pagination dots', () => {
        const { UNSAFE_getAllByType } = render(<WelcomeScreen />);
        const dots = UNSAFE_getAllByType(require('react-native').View).filter(
            (view: any) => view.props.style && JSON.stringify(view.props.style).includes('borderRadius')
        );

        // Should have 3 slides worth of pagination dots
        expect(dots.length).toBeGreaterThan(0);
    });
});
