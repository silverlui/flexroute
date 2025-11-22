import { render } from '@testing-library/react-native';
import React from 'react';
import { ThemedText } from '@/components/themed-text';

// Mock useThemeColor
jest.mock('@/hooks/use-theme-color', () => ({
    useThemeColor: () => '#000000',
}));

describe('ThemedText', () => {
    it('renders correctly with default props', () => {
        const { getByText } = render(<ThemedText>Snapshot test!</ThemedText>);
        const textElement = getByText('Snapshot test!');
        expect(textElement).toBeTruthy();
    });

    it('renders with different types', () => {
        const { getByText } = render(
            <>
                <ThemedText type="default">Default</ThemedText>
                <ThemedText type="title">Title</ThemedText>
                <ThemedText type="subtitle">Subtitle</ThemedText>
                <ThemedText type="link">Link</ThemedText>
            </>
        );

        expect(getByText('Default')).toBeTruthy();
        expect(getByText('Title')).toBeTruthy();
        expect(getByText('Subtitle')).toBeTruthy();
        expect(getByText('Link')).toBeTruthy();
    });
});
