import Colors from '@/constants/Colors';
import { Job, MOCK_CUSTOMERS, MOCK_JOBS } from '@/constants/MockData';
import { useUserLocation } from '@/hooks/useUserLocation';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MapScreen() {
    const { location } = useUserLocation();
    const [region, setRegion] = useState({
        latitude: 26.5628, // Default to Cape Coral
        longitude: -81.9495,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
    });
    const [displayJobs, setDisplayJobs] = useState<Job[]>([]);
    const [menuVisible, setMenuVisible] = useState(false);

    // Initial load: Sort by time
    useEffect(() => {
        resetRoute();
    }, []);

    const resetRoute = () => {
        const initialJobs = MOCK_JOBS.filter(job => job.date === '2023-10-22')
            .sort((a, b) => a.time.localeCompare(b.time));
        setDisplayJobs(initialJobs);
        setMenuVisible(false);
    };

    // Optimization Logic: Nearest Neighbor
    const optimizeRoute = () => {
        if (!location || displayJobs.length === 0) return;

        let currentLat = location.lat;
        let currentLon = location.lon;
        const unvisited = [...displayJobs];
        const optimized: Job[] = [];

        while (unvisited.length > 0) {
            let nearestIndex = -1;
            let minDist = Infinity;

            for (let i = 0; i < unvisited.length; i++) {
                const job = unvisited[i];
                const customer = MOCK_CUSTOMERS.find(c => c.id === job.customerId);
                if (customer) {
                    const dist = Math.sqrt(
                        Math.pow(customer.latitude - currentLat, 2) +
                        Math.pow(customer.longitude - currentLon, 2)
                    );
                    if (dist < minDist) {
                        minDist = dist;
                        nearestIndex = i;
                    }
                }
            }

            if (nearestIndex !== -1) {
                const nextJob = unvisited[nearestIndex];
                const customer = MOCK_CUSTOMERS.find(c => c.id === nextJob.customerId);
                if (customer) {
                    currentLat = customer.latitude;
                    currentLon = customer.longitude;
                }
                optimized.push(nextJob);
                unvisited.splice(nearestIndex, 1);
            } else {
                // Should not happen if data is valid
                break;
            }
        }
        setDisplayJobs(optimized);
        setMenuVisible(false);
    };

    useEffect(() => {
        if (location) {
            setRegion({
                latitude: location.lat,
                longitude: location.lon,
                latitudeDelta: 0.1,
                longitudeDelta: 0.1,
            });
        }
    }, [location]);

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                region={region}
                provider={PROVIDER_DEFAULT}
                showsUserLocation={true}
            >
                {displayJobs.map((job, index) => {
                    const customer = MOCK_CUSTOMERS.find(c => c.id === job.customerId);
                    if (!customer) return null;

                    let pinColor = Colors.primary; // Default Blue (Active/Scheduled)
                    if (job.status === 'Completed') pinColor = Colors.success; // Green
                    else if (job.status === 'In Progress') pinColor = Colors.warning; // Yellow

                    return (
                        <Marker
                            key={job.id}
                            coordinate={{ latitude: customer.latitude, longitude: customer.longitude }}
                            title={`${index + 1}. ${customer.name}`}
                            description={`${job.time} - ${job.status}`}
                            pinColor={pinColor}
                        >
                            <View style={styles.markerContainer}>
                                <View style={[styles.markerBubble, { backgroundColor: pinColor }]}>
                                    <Text style={styles.markerText}>{index + 1}</Text>
                                </View>
                                <View style={[styles.markerArrow, { borderTopColor: pinColor }]} />
                            </View>
                        </Marker>
                    );
                })}

                {location && displayJobs.length > 0 && (
                    <MapViewDirections
                        origin={{ latitude: location.lat, longitude: location.lon }}
                        destination={(() => {
                            const lastJob = displayJobs[displayJobs.length - 1];
                            const lastCustomer = MOCK_CUSTOMERS.find(c => c.id === lastJob.customerId);
                            return lastCustomer ? { latitude: lastCustomer.latitude, longitude: lastCustomer.longitude } : { latitude: location.lat, longitude: location.lon };
                        })()}
                        waypoints={displayJobs.slice(0, -1).map(job => {
                            const customer = MOCK_CUSTOMERS.find(c => c.id === job.customerId);
                            return customer ? { latitude: customer.latitude, longitude: customer.longitude } : null;
                        }).filter((wp): wp is { latitude: number; longitude: number } => wp !== null)}
                        apikey={process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ''}
                        strokeWidth={3}
                        strokeColor={Colors.primary}
                        optimizeWaypoints={false} // We handle optimization manually
                        onReady={(result: any) => {
                            // Optional: Fit map to route
                            // mapRef.current?.fitToCoordinates(result.coordinates, { ... });
                        }}
                    />
                )}
            </MapView>

            <SafeAreaView style={styles.overlay} pointerEvents="box-none">
                <View style={styles.headerContainer}>
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.title}>Today&apos;s Route</Text>
                            <Text style={styles.subtitle}>{displayJobs.length} Stops</Text>
                        </View>
                        <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.menuButton}>
                            <Ionicons name="ellipsis-horizontal-circle" size={32} color={Colors.text} />
                        </TouchableOpacity>
                    </View>

                    {menuVisible && (
                        <View style={styles.menuDropdown}>
                            <TouchableOpacity style={styles.menuItem} onPress={optimizeRoute}>
                                <Ionicons name="flash" size={20} color={Colors.accent} />
                                <Text style={styles.menuText}>Optimize Route</Text>
                            </TouchableOpacity>
                            <View style={styles.menuDivider} />
                            <TouchableOpacity style={styles.menuItem} onPress={resetRoute}>
                                <Ionicons name="refresh" size={20} color={Colors.textSecondary} />
                                <Text style={styles.menuText}>Reset Order</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </SafeAreaView>

            {/* Transparent overlay to close menu when tapping outside */}
            {menuVisible && (
                <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
                    <View style={styles.modalOverlay} />
                </TouchableWithoutFeedback>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        padding: 16,
        zIndex: 10,
    },
    headerContainer: {
        zIndex: 20,
    },
    header: {
        backgroundColor: Colors.surface,
        padding: 12,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    subtitle: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    menuButton: {
        padding: 4,
    },
    menuDropdown: {
        position: 'absolute',
        top: 70,
        right: 0,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
        minWidth: 180,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
    },
    menuText: {
        color: Colors.text,
        fontSize: 16,
        marginLeft: 12,
        fontWeight: '500',
    },
    menuDivider: {
        height: 1,
        backgroundColor: Colors.border,
        marginHorizontal: 8,
    },
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 5,
    },
    markerContainer: {
        alignItems: 'center',
    },
    markerBubble: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FFFFFF',
    },
    markerText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    markerArrow: {
        width: 0,
        height: 0,
        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderTopWidth: 8,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        transform: [{ translateY: -1 }],
    },
});
