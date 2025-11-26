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

    let pinColor = Colors.primary;
    if (job.status === 'Completed') {
        pinColor = Colors.success;
    } else if (job.status === 'In Progress') {
        pinColor = Colors.warning;
    }

    const styles = StyleSheet.create({
        markerContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
        },
        markerOuter: {
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 4,
            elevation: 5,
            zIndex: 2,
        },
        markerSelected: {
            transform: [{ scale: 1.2 }],
            borderWidth: 2,
            borderColor: '#FFFFFF',
        },
        markerInner: {
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: Colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
        },
        markerNumber: {
            fontSize: 14,
            fontWeight: 'bold',
        },
        markerTail: {
            width: 0,
            height: 0,
            backgroundColor: 'transparent',
            borderStyle: 'solid',
            borderLeftWidth: 8,
            borderRightWidth: 8,
            borderTopWidth: 8,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            marginTop: -2,
        },
    });

    return (
        <Marker
            coordinate={{ latitude: customer.latitude, longitude: customer.longitude }}
            onPress={onPress}
            tracksViewChanges={tracksViewChanges}
        >
            <View style={styles.markerContainer}>
                <View style={[
                    styles.markerOuter,
                    { backgroundColor: pinColor },
                    isSelected && styles.markerSelected
                ]}>
                    <View style={styles.markerInner}>
                        {job.status === 'Completed' ? (
                            <Check size={14} color={pinColor} />
                        ) : (
                            <Text style={[styles.markerNumber, { color: pinColor }]}>{index + 1}</Text>
                        )}
                    </View>
                </View>
                <View style={[styles.markerTail, { borderTopColor: pinColor }]} />
            </View>
        </Marker>
    );
};

export default memo(JobMarker);
