import { Colors as ColorsConstants } from '@/constants/Colors';
import { Job, MOCK_JOBS } from '@/constants/MockData';
import { useJobs } from '@/context/JobsContext';
import { useUserLocation } from '@/hooks/useUserLocation';
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Briefcase, Navigation, Calendar, X, Clock, Hourglass, PlayCircle, CircleStop, SkipForward, Check, Droplets, Leaf, Settings, FileText } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, LayoutAnimation, Linking, Platform, StyleSheet, Text, TouchableOpacity, UIManager, View, useColorScheme } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function MapScreen() {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const styles = useMemo(() => createStyles(Colors), [Colors]);

    const router = useRouter();
    const params = useLocalSearchParams<{ jobId?: string }>();
    const { location } = useUserLocation();
    const { jobs, updateJobStatus, getJobsByDate, setOptimizedRoute, isRouteOptimized, navigateToJobId, setNavigateToJobId, getCustomerById } = useJobs();
    const mapRef = useRef<MapView>(null);
    const processingNavigationRef = useRef<string | null>(null);
    const [region, setRegion] = useState({
        latitude: 26.5628,
        longitude: -81.9495,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
    });
    const [displayJobs, setDisplayJobs] = useState<Job[]>([]);

    const panToJob = (job: Job) => {
        const customer = getCustomerById(job.customerId);
        if (customer && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: customer.latitude,
                longitude: customer.longitude,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
            }, 800);
        }
    };

    const getLocalDateString = (date: Date) => {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };

    const today = new Date();
    const todayString = getLocalDateString(today);
    const [selectedDate, setSelectedDate] = useState(todayString);
    const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
    const [isMonthExpanded, setIsMonthExpanded] = useState(false);

    const toggleMonthView = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsMonthExpanded(!isMonthExpanded);
    };

    const changeMonth = (increment: number) => {
        const newMonth = new Date(currentMonth);
        newMonth.setMonth(newMonth.getMonth() + increment);
        setCurrentMonth(newMonth);
    };

    const goToToday = () => {
        setSelectedDate(todayString);
        setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
        if (isMonthExpanded) {
            toggleMonthView();
        }
    };

    const getWeekDates = () => {
        const date = new Date(selectedDate);
        const day = date.getDay();
        const diff = date.getDate() - day;
        const sunday = new Date(date);
        sunday.setDate(diff);

        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(sunday);
            d.setDate(d.getDate() + i);
            const dateStr = getLocalDateString(d);
            const jobCount = MOCK_JOBS.filter(j => j.date === dateStr).length;
            return {
                fullDate: dateStr,
                dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
                dayNumber: d.getDate(),
                isToday: dateStr === todayString,
                hasJobs: jobCount > 0,
                jobCount,
            };
        });
    };

    const weekDates = getWeekDates();

    const getMonthDates = () => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startDayOfWeek = firstDay.getDay();

        const days = [];
        for (let i = 0; i < startDayOfWeek; i++) {
            days.push(null);
        }
        for (let i = 1; i <= daysInMonth; i++) {
            const d = new Date(year, month, i);
            const dateStr = getLocalDateString(d);
            const jobCount = MOCK_JOBS.filter(j => j.date === dateStr).length;
            days.push({
                date: d,
                dateStr,
                isToday: dateStr === todayString,
                hasJobs: jobCount > 0,
                jobCount,
            });
        }
        return days;
    };

    const monthDates = getMonthDates();

    const handleDateSelect = (dateString: string) => {
        setSelectedDate(dateString);
        const date = new Date(dateString);
        if (date.getMonth() !== currentMonth.getMonth() || date.getFullYear() !== currentMonth.getFullYear()) {
            setCurrentMonth(new Date(date.getFullYear(), date.getMonth(), 1));
        }
        if (isMonthExpanded) {
            toggleMonthView();
        }
    };

    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const [timerActive, setTimerActive] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);

    // Swipe navigation state
    const translateX = useSharedValue(0);

    const navigateToNextJob = () => {
        const currentIndex = displayJobs.findIndex(j => j.id === selectedJobId);
        if (currentIndex < displayJobs.length - 1) {
            const nextJob = displayJobs[currentIndex + 1];
            setSelectedJobId(nextJob.id);
            panToJob(nextJob);
            // Reset timer for the new job if it's not in progress
            if (nextJob.status !== 'In Progress') {
                setTimerActive(false);
                setElapsedTime(0);
            }
        }
    };

    const navigateToPrevJob = () => {
        const currentIndex = displayJobs.findIndex(j => j.id === selectedJobId);
        if (currentIndex > 0) {
            const prevJob = displayJobs[currentIndex - 1];
            setSelectedJobId(prevJob.id);
            panToJob(prevJob);
            // Reset timer for the new job if it's not in progress
            if (prevJob.status !== 'In Progress') {
                setTimerActive(false);
                setElapsedTime(0);
            }
        }
    };

    const swipeGesture = Gesture.Pan()
        .onUpdate((event) => {
            translateX.value = event.translationX;
        })
        .onEnd((event) => {
            const SWIPE_THRESHOLD = 80;

            if (event.translationX < -SWIPE_THRESHOLD) {
                // Swipe left - go to next job
                runOnJS(navigateToNextJob)();
            } else if (event.translationX > SWIPE_THRESHOLD) {
                // Swipe right - go to previous job
                runOnJS(navigateToPrevJob)();
            }

            translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
        });

    const animatedOverlayStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value * 0.3 }],
    }));

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timerActive) {
            interval = setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000) as unknown as NodeJS.Timeout;
        }
        return () => clearInterval(interval);
    }, [timerActive]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleJobSelect = (jobId: string) => {
        const job = displayJobs.find(j => j.id === jobId);
        if (job) {
            setSelectedJobId(jobId);
            panToJob(job);
            // Only reset timer if selecting a different job or job is not in progress
            if (job.status !== 'In Progress') {
                setTimerActive(false);
                setElapsedTime(0);
            }
        }
    };

    const handleCloseJob = () => {
        setSelectedJobId(null);
    };

    const startJob = () => {
        if (selectedJobId) {
            updateJobStatus(selectedJobId, 'In Progress');
        }
        setTimerActive(true);
    };

    const endJob = () => {
        setTimerActive(false);

        if (selectedJobId) {
            updateJobStatus(selectedJobId, 'Completed');
        }

        // Find next scheduled job
        const currentIndex = displayJobs.findIndex(j => j.id === selectedJobId);
        const nextJob = displayJobs.slice(currentIndex + 1).find(j => j.status === 'Scheduled');

        if (nextJob) {
            // Pan to next job then select it
            panToJob(nextJob);
            setTimeout(() => {
                setSelectedJobId(nextJob.id);
                setElapsedTime(0);
            }, 600);
        } else {
            // No more jobs
            Alert.alert(
                'Route Complete!',
                `All jobs completed. Total time: ${formatTime(elapsedTime)}`,
                [{ text: 'Done', onPress: () => setSelectedJobId(null) }]
            );
        }
    };

    const skipJob = () => {
        const currentIndex = displayJobs.findIndex(j => j.id === selectedJobId);
        const nextJob = displayJobs.slice(currentIndex + 1).find(j => j.status !== 'Completed');

        if (nextJob) {
            setSelectedJobId(nextJob.id);
            setTimerActive(false);
            setElapsedTime(0);
        } else {
            setSelectedJobId(null);
        }
    };

    const openDirections = () => {
        const job = displayJobs.find(j => j.id === selectedJobId);
        const customer = getCustomerById(job?.customerId || '');
        if (!customer) return;

        const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
        const latLng = `${customer.latitude},${customer.longitude}`;
        const label = customer.name;
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`
        });

        if (url) {
            Linking.openURL(url);
        }
    };

    // Clear selection only when date changes
    useEffect(() => {
        setSelectedJobId(null);
        setTimerActive(false);
        setElapsedTime(0);
    }, [selectedDate]);

    // Update display jobs when jobs or date changes, but preserve selection
    useEffect(() => {
        resetRoute();
    }, [selectedDate, jobs]);

    const resetRoute = () => {
        const initialJobs = getJobsByDate(selectedDate);
        setDisplayJobs(initialJobs);
    };

    const optimizeRoute = () => {
        if (!location || displayJobs.length === 0) return;

        const calculateTotalDistance = (jobs: Job[]) => {
            let totalDist = 0;
            let currentLat = location.lat;
            let currentLon = location.lon;

            for (const job of jobs) {
                const customer = getCustomerById(job.customerId);
                if (customer) {
                    totalDist += Math.sqrt(
                        Math.pow(customer.latitude - currentLat, 2) +
                        Math.pow(customer.longitude - currentLon, 2)
                    );
                    currentLat = customer.latitude;
                    currentLon = customer.longitude;
                }
            }
            return totalDist;
        };

        let currentLat = location.lat;
        let currentLon = location.lon;
        const unvisited = [...displayJobs];
        const route: Job[] = [];

        while (unvisited.length > 0) {
            let nearestIndex = -1;
            let minDist = Infinity;

            for (let i = 0; i < unvisited.length; i++) {
                const job = unvisited[i];
                const customer = getCustomerById(job.customerId);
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
                const customer = getCustomerById(nextJob.customerId);
                if (customer) {
                    currentLat = customer.latitude;
                    currentLon = customer.longitude;
                }
                route.push(nextJob);
                unvisited.splice(nearestIndex, 1);
            } else {
                break;
            }
        }

        let improved = true;
        while (improved) {
            improved = false;

            for (let i = 0; i < route.length - 1; i++) {
                for (let k = i + 1; k < route.length; k++) {
                    const newRoute = [...route];
                    const segment = newRoute.slice(i, k + 1).reverse();
                    newRoute.splice(i, segment.length, ...segment);

                    if (calculateTotalDistance(newRoute) < calculateTotalDistance(route)) {
                        route.splice(0, route.length, ...newRoute);
                        improved = true;
                    }
                }
            }
        }

        setDisplayJobs(route);
        // Save optimized order to context
        setOptimizedRoute(selectedDate, route.map(j => j.id));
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

    // Handle navigation from Schedule tab, Job Details, or route params
    useEffect(() => {
        // Check both route params and context state for job ID to navigate to
        const jobIdToNavigate = params.jobId || navigateToJobId;

        console.log('Map: useEffect triggered, params.jobId:', params.jobId, 'navigateToJobId:', navigateToJobId, 'processing:', processingNavigationRef.current);

        if (jobIdToNavigate && jobIdToNavigate !== processingNavigationRef.current) {
            console.log('Map: Processing navigation to job ID:', jobIdToNavigate);

            // Mark this job as being processed
            processingNavigationRef.current = jobIdToNavigate;

            // Clear the context navigation state if it was used
            if (navigateToJobId) {
                setNavigateToJobId(null);
            }

            // Clear the route params by replacing with clean route (only if params.jobId exists)
            if (params.jobId) {
                router.setParams({ jobId: undefined });
            }

            // Find the job
            const job = jobs.find(j => j.id === jobIdToNavigate);
            if (job) {
                console.log('Map: Found job:', job.id, 'on date:', job.date);

                // Switch to the job's date if different
                if (job.date !== selectedDate) {
                    console.log('Map: Switching date from', selectedDate, 'to', job.date);
                    setSelectedDate(job.date);
                    const jobDateObj = new Date(job.date);
                    if (jobDateObj.getMonth() !== currentMonth.getMonth() || jobDateObj.getFullYear() !== currentMonth.getFullYear()) {
                        setCurrentMonth(new Date(jobDateObj.getFullYear(), jobDateObj.getMonth(), 1));
                    }
                }

                // Select and pan to the job after a delay to allow date change to process
                setTimeout(() => {
                    console.log('Map: Selecting job and panning to it:', jobIdToNavigate);
                    setSelectedJobId(jobIdToNavigate);
                    panToJob(job);
                    setTimerActive(false);
                    setElapsedTime(0);
                    // Clear the processing ref after completion
                    processingNavigationRef.current = null;
                }, 300);
            } else {
                console.log('Map: Job not found for ID:', jobIdToNavigate);
                processingNavigationRef.current = null;
            }
        }
    }, [params.jobId, navigateToJobId, jobs, selectedDate, currentMonth]);

    const selectedDateObj = useMemo(() => new Date(selectedDate), [selectedDate]);
    const formattedSelectedDate = selectedDateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
    });

    const getServiceIcon = (serviceType: string) => {
        switch (serviceType) {
            case 'Pool': return Droplets;
            case 'Lawn': return Leaf;
            case 'HVAC': return Settings;
            default: return Briefcase;
        }
    };

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                region={region}
                provider={PROVIDER_DEFAULT}
                showsUserLocation={true}
            >
                {displayJobs.map((job, index) => {
                    const customer = getCustomerById(job.customerId);
                    if (!customer) return null;

                    let pinColor = Colors.primary;
                    if (job.status === 'Completed') {
                        pinColor = Colors.success;
                    } else if (job.status === 'In Progress') {
                        pinColor = Colors.warning;
                    }

                    const isSelected = selectedJobId === job.id;

                    return (
                        <Marker
                            key={job.id}
                            coordinate={{ latitude: customer.latitude, longitude: customer.longitude }}
                            onPress={() => handleJobSelect(job.id)}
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
                })}

                {location && displayJobs.length > 1 && (
                    <MapViewDirections
                        origin={(() => {
                            const firstJob = displayJobs[0];
                            const firstCustomer = getCustomerById(firstJob.customerId);
                            return firstCustomer ? { latitude: firstCustomer.latitude, longitude: firstCustomer.longitude } : { latitude: location.lat, longitude: location.lon };
                        })()}
                        destination={(() => {
                            const lastJob = displayJobs[displayJobs.length - 1];
                            const lastCustomer = getCustomerById(lastJob.customerId);
                            return lastCustomer ? { latitude: lastCustomer.latitude, longitude: lastCustomer.longitude } : { latitude: location.lat, longitude: location.lon };
                        })()}
                        waypoints={displayJobs.slice(1, -1).map(job => {
                            const customer = getCustomerById(job.customerId);
                            return customer ? { latitude: customer.latitude, longitude: customer.longitude } : null;
                        }).filter((wp): wp is { latitude: number; longitude: number } => wp !== null)}
                        apikey={process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ''}
                        strokeWidth={4}
                        strokeColor={Colors.primary}
                        optimizeWaypoints={false}
                    />
                )}
            </MapView>

            {/* Date Selector */}
            <SafeAreaView style={styles.dateSelectorContainer} pointerEvents="box-none">
                <View style={styles.dateSelector}>
                    {/* Header with month and today button */}
                    <View style={styles.calendarHeader}>
                        <TouchableOpacity onPress={toggleMonthView} style={styles.monthButton}>
                            <Text style={styles.monthText}>
                                {currentMonth.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </Text>
                            {isMonthExpanded ? (
                                <ChevronUp size={18} color={Colors.primary} />
                            ) : (
                                <ChevronDown size={18} color={Colors.primary} />
                            )}
                        </TouchableOpacity>
                        {selectedDate !== todayString && (
                            <TouchableOpacity onPress={goToToday} style={styles.todayButton}>
                                <Text style={styles.todayButtonText}>Today</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {isMonthExpanded ? (
                        <View style={styles.monthContainer}>
                            <View style={styles.monthNav}>
                                <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.navButton}>
                                    <ChevronLeft size={20} color={Colors.primary} />
                                </TouchableOpacity>
                                <Text style={styles.monthNavTitle}>
                                    {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                </Text>
                                <TouchableOpacity onPress={() => changeMonth(1)} style={styles.navButton}>
                                    <ChevronRight size={20} color={Colors.primary} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.monthGrid}>
                                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                                    <Text key={`head-${index}`} style={styles.gridHeader}>{day}</Text>
                                ))}
                                {monthDates.map((item, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={[
                                            styles.gridDay,
                                            item?.dateStr === selectedDate && styles.selectedGridDay,
                                            item?.isToday && item?.dateStr !== selectedDate && styles.todayGridDay
                                        ]}
                                        onPress={() => item && handleDateSelect(item.dateStr)}
                                        disabled={!item}
                                    >
                                        <Text style={[
                                            styles.gridDayText,
                                            item?.dateStr === selectedDate && styles.selectedGridDayText,
                                            item?.isToday && item?.dateStr !== selectedDate && styles.todayGridDayText
                                        ]}>
                                            {item ? item.date.getDate() : ''}
                                        </Text>
                                        {item?.hasJobs && (
                                            <View style={[
                                                styles.gridDot,
                                                item.dateStr === selectedDate && styles.gridDotSelected
                                            ]} />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    ) : (
                        <View style={styles.weekStrip}>
                            {weekDates.map((date) => (
                                <TouchableOpacity
                                    key={date.fullDate}
                                    style={[
                                        styles.dateItem,
                                        selectedDate === date.fullDate && styles.selectedDateItem,
                                        date.isToday && selectedDate !== date.fullDate && styles.todayDateItem
                                    ]}
                                    onPress={() => handleDateSelect(date.fullDate)}
                                >
                                    <Text style={[
                                        styles.dateDay,
                                        selectedDate === date.fullDate && styles.selectedDateText
                                    ]}>{date.dayName}</Text>
                                    <Text style={[
                                        styles.dateNumber,
                                        selectedDate === date.fullDate && styles.selectedDateText,
                                        date.isToday && selectedDate !== date.fullDate && styles.todayDateNumber
                                    ]}>{date.dayNumber}</Text>
                                    {date.hasJobs && (
                                        <View style={[
                                            styles.dateDot,
                                            selectedDate === date.fullDate && styles.dateDotSelected
                                        ]} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                {/* Job count and optimize button */}
                {displayJobs.length > 0 && !selectedJobId && (
                    <View style={styles.topActionRow}>
                        <View style={styles.jobCountBadge}>
                            <Briefcase size={14} color={Colors.primary} />
                            <Text style={styles.jobCountText}>
                                {displayJobs.length} job{displayJobs.length !== 1 ? 's' : ''}
                            </Text>
                        </View>
                        {location && (
                            <TouchableOpacity
                                style={[
                                    styles.optimizeButton,
                                    isRouteOptimized(selectedDate) && styles.optimizeButtonActive
                                ]}
                                onPress={optimizeRoute}
                            >
                                <Navigation
                                    size={14}
                                    color={isRouteOptimized(selectedDate) ? Colors.success : Colors.primary}
                                />
                                <Text style={[
                                    styles.optimizeButtonText,
                                    isRouteOptimized(selectedDate) && styles.optimizeButtonTextActive
                                ]}>
                                    {isRouteOptimized(selectedDate) ? 'Optimized' : 'Optimize'}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </SafeAreaView>

            {/* Empty state */}
            {displayJobs.length === 0 && !selectedJobId && (
                <View style={styles.emptyState}>
                    <View style={styles.emptyStateCard}>
                        <Calendar size={32} color={Colors.textSecondary} />
                        <Text style={styles.emptyStateTitle}>No jobs scheduled</Text>
                        <Text style={styles.emptyStateText}>{formattedSelectedDate}</Text>
                    </View>
                </View>
            )}

            {/* Job overlay */}
            <SafeAreaView style={styles.overlay} pointerEvents="box-none">
                {selectedJobId && (
                    <GestureDetector gesture={swipeGesture}>
                        <Animated.View style={[styles.jobOverlay, animatedOverlayStyle]}>
                            {(() => {
                                const job = displayJobs.find(j => j.id === selectedJobId);
                                const customer = getCustomerById(job?.customerId || '');
                                if (!job || !customer) return null;

                                const jobIndex = displayJobs.findIndex(j => j.id === selectedJobId) + 1;

                                return (
                                    <>
                                        <View style={styles.jobHeader}>
                                            <View style={styles.jobHeaderLeft}>
                                                <View style={[styles.jobIndexBadge, { backgroundColor: Colors.primary }]}>
                                                    <Text style={styles.jobIndexText}>{jobIndex}</Text>
                                                </View>
                                                <View style={styles.jobInfo}>
                                                    <Text style={styles.jobTitle}>{customer.name}</Text>
                                                    <Text style={styles.jobSubtitle}>{customer.address}</Text>
                                                </View>
                                            </View>
                                            <TouchableOpacity onPress={handleCloseJob} style={styles.closeButton}>
                                                <X size={24} color={Colors.textSecondary} />
                                            </TouchableOpacity>
                                        </View>

                                        <View style={styles.jobMeta}>
                                            <View style={styles.jobMetaItem}>
                                                {React.createElement(getServiceIcon(customer.serviceType), { size: 16, color: Colors.primary })}
                                                <Text style={styles.jobMetaText}>{customer.serviceType}</Text>
                                            </View>
                                            <View style={styles.jobMetaItem}>
                                                <Clock size={16} color={Colors.textSecondary} />
                                                <Text style={styles.jobMetaText}>{job.time}</Text>
                                            </View>
                                            <View style={styles.jobMetaItem}>
                                                <Hourglass size={16} color={Colors.textSecondary} />
                                                <Text style={styles.jobMetaText}>{job.predictedDuration}</Text>
                                            </View>
                                        </View>

                                        <TouchableOpacity
                                            style={styles.viewDetailsButton}
                                            onPress={() => router.push(`/job/${job.id}`)}
                                        >
                                            <FileText size={16} color={Colors.primary} />
                                            <Text style={styles.viewDetailsText}>View Full Details</Text>
                                        </TouchableOpacity>

                                        <View style={styles.actionRow}>
                                            <View style={styles.timerContainer}>
                                                <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
                                                {job.status === 'In Progress' && (
                                                    <View style={styles.timerActive}>
                                                        <View style={styles.timerDot} />
                                                    </View>
                                                )}
                                            </View>

                                            <TouchableOpacity style={styles.directionsButton} onPress={openDirections}>
                                                <Navigation size={22} color="#fff" />
                                            </TouchableOpacity>
                                        </View>

                                        {job.status === 'Completed' ? (
                                            <View style={styles.completedBanner}>
                                                <Check size={20} color={Colors.success} />
                                                <Text style={styles.completedBannerText}>Job Completed</Text>
                                            </View>
                                        ) : job.status === 'In Progress' ? (
                                            <View style={styles.buttonRow}>
                                                <TouchableOpacity style={styles.skipButton} onPress={skipJob}>
                                                    <SkipForward size={18} color={Colors.textSecondary} />
                                                    <Text style={styles.skipButtonText}>Skip</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity style={styles.endJobButton} onPress={endJob}>
                                                    <CircleStop size={20} color="#fff" />
                                                    <Text style={styles.endJobButtonText}>End Job</Text>
                                                </TouchableOpacity>
                                            </View>
                                        ) : (
                                            <TouchableOpacity style={styles.startJobButton} onPress={startJob}>
                                                <PlayCircle size={20} color="#fff" />
                                                <Text style={styles.startJobButtonText}>Start Job</Text>
                                            </TouchableOpacity>
                                        )}
                                    </>
                                );
                            })()}
                        </Animated.View>
                    </GestureDetector>
                )}
            </SafeAreaView>
        </View>
    );
}

const createStyles = (Colors: typeof ColorsConstants.light) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    dateSelectorContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 20,
        alignItems: 'center',
    },
    dateSelector: {
        backgroundColor: Colors.surface,
        paddingHorizontal: 12,
        paddingTop: 12,
        paddingBottom: 8,
        borderRadius: 20,
        marginTop: 10,
        width: '92%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
    },
    calendarHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    monthButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceHighlight,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
    },
    monthText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
        marginRight: 4,
    },
    todayButton: {
        backgroundColor: Colors.primary + '20',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    todayButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.primary,
    },
    weekStrip: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dateItem: {
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 6,
        borderRadius: 12,
        minWidth: 40,
    },
    selectedDateItem: {
        backgroundColor: Colors.primary,
    },
    todayDateItem: {
        backgroundColor: Colors.primary + '15',
    },
    dateDay: {
        fontSize: 11,
        color: Colors.textSecondary,
        marginBottom: 4,
        fontWeight: '500',
    },
    dateNumber: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    todayDateNumber: {
        color: Colors.primary,
    },
    selectedDateText: {
        color: '#FFFFFF',
    },
    dateDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: Colors.primary,
        marginTop: 4,
    },
    dateDotSelected: {
        backgroundColor: '#FFFFFF',
    },
    jobCountBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    jobCountText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.text,
        marginLeft: 6,
    },
    topActionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 8,
    },
    optimizeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        gap: 4,
    },
    optimizeButtonActive: {
        backgroundColor: Colors.success + '20',
    },
    optimizeButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.primary,
    },
    optimizeButtonTextActive: {
        color: Colors.success,
    },
    overlay: {
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        padding: 16,
        zIndex: 10,
    },
    markerContainer: {
        alignItems: 'center',
    },
    markerOuter: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    markerSelected: {
        width: 38,
        height: 38,
        borderRadius: 19,
        borderWidth: 3,
        borderColor: '#FFFFFF',
    },
    markerInner: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    markerNumber: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    markerTail: {
        width: 0,
        height: 0,
        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderTopWidth: 8,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        marginTop: -2,
    },
    emptyState: {
        position: 'absolute',
        bottom: 100,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    emptyStateCard: {
        backgroundColor: Colors.surface,
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    emptyStateTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
        marginTop: 8,
    },
    emptyStateText: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    jobOverlay: {
        backgroundColor: Colors.surface,
        padding: 16,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 8,
    },
    jobHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    jobHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    jobIndexBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    jobIndexText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    jobInfo: {
        flex: 1,
    },
    jobTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    jobSubtitle: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    closeButton: {
        padding: 4,
    },
    jobMeta: {
        flexDirection: 'row',
        marginBottom: 16,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    jobMetaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    jobMetaText: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginLeft: 4,
    },
    viewDetailsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.primary + '40',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 10,
        marginBottom: 12,
        gap: 6,
    },
    viewDetailsText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.primary,
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        padding: 12,
        borderRadius: 12,
        flex: 1,
        marginRight: 10,
        justifyContent: 'space-between',
    },
    timerText: {
        fontSize: 24,
        fontWeight: 'bold',
        fontVariant: ['tabular-nums'],
        color: Colors.text,
    },
    timerActive: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    timerDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.error,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    directionsButton: {
        backgroundColor: Colors.accent,
        width: 50,
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 10,
    },
    startJobButton: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    startJobButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15,
        marginLeft: 8,
    },
    endJobButton: {
        backgroundColor: Colors.success,
        flexDirection: 'row',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    endJobButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15,
        marginLeft: 8,
    },
    skipButton: {
        backgroundColor: Colors.surfaceHighlight,
        flexDirection: 'row',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    skipButtonText: {
        color: Colors.textSecondary,
        fontWeight: '600',
        fontSize: 14,
        marginLeft: 6,
    },
    completedBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.success + '20',
        padding: 12,
        borderRadius: 12,
    },
    completedBannerText: {
        color: Colors.success,
        fontWeight: '600',
        fontSize: 14,
        marginLeft: 8,
    },
    monthContainer: {
        paddingTop: 4,
    },
    monthNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    navButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.surfaceHighlight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    monthNavTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
    },
    monthGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    gridHeader: {
        width: '14.28%',
        textAlign: 'center',
        fontWeight: '600',
        color: Colors.textSecondary,
        fontSize: 11,
        marginBottom: 4,
    },
    gridDay: {
        width: '14.28%',
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 2,
    },
    selectedGridDay: {
        backgroundColor: Colors.primary,
        borderRadius: 20,
    },
    todayGridDay: {
        backgroundColor: Colors.primary + '15',
        borderRadius: 20,
    },
    gridDayText: {
        fontSize: 12,
        color: Colors.text,
    },
    selectedGridDayText: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
    todayGridDayText: {
        color: Colors.primary,
        fontWeight: '600',
    },
    gridDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: Colors.primary,
        marginTop: 2,
    },
    gridDotSelected: {
        backgroundColor: '#FFFFFF',
    },
});
