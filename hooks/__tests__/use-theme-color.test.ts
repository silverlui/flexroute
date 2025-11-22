import { renderHook } from '@testing-library/react-native';
import { useThemeColor } from '@/hooks/use-theme-color';

// Mock the useColorScheme hook
jest.mock('@/hooks/use-color-scheme', () => ({
    useColorScheme: jest.fn(),
}));

// Mock Colors
jest.mock('@/constants/theme', () => ({
    Colors: {
        light: {
            background: '#ffffff',
            text: '#000000',
            primary: '#0000ff',
        },
        dark: {
            background: '#000000',
            text: '#ffffff',
            primary: '#ff00ff',
        },
    },
}));

describe('useThemeColor', () => {
    const { useColorScheme } = require('@/hooks/use-color-scheme');

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('returns light color when theme is light', () => {
        useColorScheme.mockReturnValue('light');

        const { result } = renderHook(() =>
            useThemeColor({ light: undefined, dark: undefined }, 'background')
        );

        expect(result.current).toBe('#ffffff');
    });

    it('returns dark color when theme is dark', () => {
        useColorScheme.mockReturnValue('dark');

        const { result } = renderHook(() =>
            useThemeColor({ light: undefined, dark: undefined }, 'background')
        );

        expect(result.current).toBe('#000000');
    });

    it('returns prop color over theme color in light mode', () => {
        useColorScheme.mockReturnValue('light');

        const { result } = renderHook(() =>
            useThemeColor({ light: '#custom-light', dark: undefined }, 'background')
        );

        expect(result.current).toBe('#custom-light');
    });

    it('returns prop color over theme color in dark mode', () => {
        useColorScheme.mockReturnValue('dark');

        const { result } = renderHook(() =>
            useThemeColor({ light: undefined, dark: '#custom-dark' }, 'background')
        );

        expect(result.current).toBe('#custom-dark');
    });

    it('defaults to light theme when colorScheme is null', () => {
        useColorScheme.mockReturnValue(null);

        const { result } = renderHook(() =>
            useThemeColor({ light: undefined, dark: undefined }, 'text')
        );

        expect(result.current).toBe('#000000');
    });

    it('returns correct primary color in light mode', () => {
        useColorScheme.mockReturnValue('light');

        const { result } = renderHook(() =>
            useThemeColor({ light: undefined, dark: undefined }, 'primary')
        );

        expect(result.current).toBe('#0000ff');
    });

    it('returns correct primary color in dark mode', () => {
        useColorScheme.mockReturnValue('dark');

        const { result } = renderHook(() =>
            useThemeColor({ light: undefined, dark: undefined }, 'primary')
        );

        expect(result.current).toBe('#ff00ff');
    });
});
