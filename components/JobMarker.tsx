import { Colors as ColorsConstants } from '@/constants/Colors';
import { Job } from '@/constants/MockData';
import { Check } from 'lucide-react-native';
import React, { memo, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';

interface JobMarkerProps {
    job: Job;
    index: number;
    isSelected: boolean;
    onPress: () => void;
    customer: any; // Using any for now to avoid importing Customer type if not easily available, but ideally should be typed
    theme: 'light' | 'dark';
}

const JobMarker = ({ job, index, isSelected, onPress, customer, theme }: JobMarkerProps) => {
    const [tracksViewChanges, setTracksViewChanges] = useState(true);
    const Colors = ColorsConstants[theme];

    // Optimization: Turn off tracking after initial render
    useEffect(() => {
        if (tracksViewChanges) {
            const timer = setTimeout(() => {
                setTracksViewChanges(false);
            }, 100); // Small delay to ensure render is captured
            return () => clearTimeout(timer);
        }
    }, [tracksViewChanges]);

    // Re-enable tracking when props that affect appearance change
    useEffect(() => {
        setTracksViewChanges(true);
    }, [isSelected, job.status, theme]);

    if (!customer) return null;

    // Color scheme - vibrant colors with darker borders
    let pinColor = '#3B82F6'; // Blue
    let borderColor = '#1E40AF'; // Dark blue

    if (job.status === 'Completed') {
        pinColor = '#10B981'; // Green
        borderColor = '#047857'; // Dark green
    } else if (job.status === 'In Progress') {
        pinColor = '#F59E0B'; // Amber
        borderColor = '#D97706'; // Dark amber
    }

    // Size calculations to prevent clipping
    const baseSize = isSelected ? 36 : 30;
    const fontSize = isSelected ? 15 : 13;
    const iconSize = isSelected ? 16 : 14;
    const borderWidth = 2.5;

    const styles = StyleSheet.create({
        markerContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            width: 60,
            height: 60,
        },
        pinBody: {
            width: baseSize,
            height: baseSize,
            borderRadius: baseSize / 2,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: borderWidth,
            borderColor: borderColor,
            backgroundColor: pinColor,
        },
        markerNumber: {
            fontSize: fontSize,
            fontWeight: '800',
            color: '#FFFFFF',
        },
    });

    return (
        <Marker
            coordinate={{ latitude: customer.latitude, longitude: customer.longitude }}
            onPress={onPress}
            tracksViewChanges={tracksViewChanges}
            anchor={{ x: 0.5, y: 0.5 }}
        >
            <View style={styles.markerContainer}>
                <View style={styles.pinBody}>
                    {job.status === 'Completed' ? (
                        <Check size={iconSize} color="#FFFFFF" strokeWidth={3.5} />
                    ) : (
                        <Text style={styles.markerNumber}>{index + 1}</Text>
                    )}
                </View>
            </View>
        </Marker>
    );
};

export default memo(JobMarker);
