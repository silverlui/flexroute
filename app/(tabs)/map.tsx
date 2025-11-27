import JobMarker from '@/components/JobMarker';
import MenuButton from '@/components/MenuButton';
import { Colors as ColorsConstants } from '@/constants/Colors';
import { darkMapStyle } from '@/constants/MapStyles';
import { Job, MOCK_JOBS } from '@/constants/MockData';
import { useJobs } from '@/context/JobsContext';
import { useUserLocation } from '@/hooks/useUserLocation';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Briefcase, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleStop, Clock, Droplets, FileText, Hourglass, Layers, Leaf, Navigation, PlayCircle, Settings, SkipForward, X, Zap } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, LayoutAnimation, Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, UIManager, View, useColorScheme } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
<<<<<<< HEAD
import MapView, { MapType, PROVIDER_GOOGLE } from 'react-native-maps';
=======
import MapView, { MapType, Marker, PROVIDER_DEFAULT } from 'react-native-maps';
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3
import MapViewDirections from 'react-native-maps-directions';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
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
    const [mapType, setMapType] = useState<MapType>('standard');

<<<<<<< HEAD
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const drawerTranslateX = useSharedValue(280); // Start off-screen (right)

    useEffect(() => {
        drawerTranslateX.value = withTiming(isScheduleOpen ? 0 : 280, {
            duration: 300,
            easing: Easing.out(Easing.cubic),
        });
    }, [isScheduleOpen]);

    const toggleSchedule = () => {
        setIsScheduleOpen(!isScheduleOpen);
    };
=======
    // Bottom sheet state
    const SHEET_HEIGHT = 400;
    const COLLAPSED_HEIGHT = 50; // Reduced height when collapsed - just handle visible
    const TAB_BAR_HEIGHT = 75; // Height + clearance above tab bar
    const sheetY = useSharedValue(SHEET_HEIGHT - COLLAPSED_HEIGHT); // Start collapsed
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3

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
        const [year, month, dayNum] = selectedDate.split('-').map(Number);
        const date = new Date(year, month - 1, dayNum);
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
        const [year, month, day] = dateString.split('-').map(Number);
        const date = new Date(year, month - 1, day);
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

    const selectedDateObj = useMemo(() => {
        const [year, month, day] = selectedDate.split('-').map(Number);
        return new Date(year, month - 1, day);
    }, [selectedDate]);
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

    const toggleMapType = () => {
        setMapType(prev => prev === 'standard' ? 'satellite' : 'standard');
    };

    const centerOnUserLocation = () => {
        if (location && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: location.lat,
                longitude: location.lon,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
            }, 1000);
        }
    };

<<<<<<< HEAD
    const animatedDrawerStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: drawerTranslateX.value }],
    }));

    const animatedControlsStyle = useAnimatedStyle(() => ({
        bottom: 70, // Fixed position
=======
    // Bottom sheet gesture
    const startY = useSharedValue(0);

    const sheetGesture = Gesture.Pan()
        .onStart(() => {
            startY.value = sheetY.value;
        })
        .onUpdate((e) => {
            const newY = startY.value + e.translationY;
            if (newY >= 0 && newY <= SHEET_HEIGHT - COLLAPSED_HEIGHT) {
                sheetY.value = newY;
            }
        })
        .onEnd((e) => {
            const velocityThreshold = 500;
            const midPoint = (SHEET_HEIGHT - COLLAPSED_HEIGHT) / 2;

            if (e.velocityY > velocityThreshold) {
                // Swipe down - collapse
                sheetY.value = withSpring(SHEET_HEIGHT - COLLAPSED_HEIGHT, {
                    damping: 25,
                    stiffness: 250,
                    mass: 0.5
                });
            } else if (e.velocityY < -velocityThreshold) {
                // Swipe up - expand
                sheetY.value = withSpring(0, {
                    damping: 25,
                    stiffness: 250,
                    mass: 0.5
                });
            } else {
                // Snap based on position
                if (sheetY.value > midPoint) {
                    sheetY.value = withSpring(SHEET_HEIGHT - COLLAPSED_HEIGHT, {
                        damping: 25,
                        stiffness: 250,
                        mass: 0.5
                    });
                } else {
                    sheetY.value = withSpring(0, {
                        damping: 25,
                        stiffness: 250,
                        mass: 0.5
                    });
                }
            }
        });

    const animatedSheetStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: sheetY.value }],
    }));

    const animatedControlsStyle = useAnimatedStyle(() => ({
        bottom: TAB_BAR_HEIGHT + SHEET_HEIGHT + 16 - sheetY.value,
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3
    }));

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Completed': return Colors.success;
            case 'In Progress': return Colors.warning;
            case 'Scheduled': return Colors.primary;
            default: return Colors.textSecondary;
        }
    };

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                region={region}
<<<<<<< HEAD
                provider={PROVIDER_GOOGLE}
=======
                provider={PROVIDER_DEFAULT}
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3
                mapType={mapType}
                showsUserLocation={true}
                customMapStyle={colorScheme === 'dark' ? darkMapStyle : undefined}
            >
                {displayJobs.map((job, index) => {
                    const customer = getCustomerById(job.customerId);
                    if (!customer) return null;

                    const isSelected = selectedJobId === job.id;

                    return (
                        <JobMarker
                            key={job.id}
                            job={job}
                            index={index}
                            isSelected={isSelected}
                            onPress={() => handleJobSelect(job.id)}
                            customer={customer}
                            theme={theme}
                        />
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
<<<<<<< HEAD
                    {/* Header with menu button, month, total jobs, and today button */}
                    <View style={styles.calendarHeader}>
                        {/* Left: Menu Button */}
                        <MenuButton />

                        {/* Month Dropdown */}
                        {/* Month Dropdown - Centered Absolutely */}
                        <View style={styles.monthCenterContainer} pointerEvents="box-none">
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
                        </View>

                        {/* Center: Total Jobs Badge - Only when jobs exist */}


                        {/* Right: Today Button and Schedule Toggle */}
                        <View style={styles.headerRight}>
                            {selectedDate !== todayString && (
                                <TouchableOpacity onPress={goToToday} style={styles.todayButton}>
                                    <Text style={styles.todayButtonText}>Today</Text>
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity onPress={toggleSchedule} style={styles.headerScheduleButton}>
                                <Calendar size={24} color={Colors.primary} />
                            </TouchableOpacity>
                        </View>
=======
                    {/* Header with month, total jobs, and today button */}
                    <View style={styles.calendarHeader}>
                        {/* Left: Month Dropdown */}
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

                        {/* Center: Total Jobs Badge - Only when jobs exist */}
                        {displayJobs.length > 0 && (
                            <View style={styles.jobCountBadgeHeader}>
                                <Briefcase size={12} color={Colors.primary} />
                                <Text style={styles.jobCountTextHeader}>
                                    {displayJobs.length}
                                </Text>
                            </View>
                        )}

                        {/* Right: Today Button or Spacer */}
                        {selectedDate !== todayString ? (
                            <TouchableOpacity onPress={goToToday} style={styles.todayButton}>
                                <Text style={styles.todayButtonText}>Today</Text>
                            </TouchableOpacity>
                        ) : (
                            <View style={styles.headerSpacer} />
                        )}
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3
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
            </SafeAreaView>

            {/* Bottom Right Map Controls */}
            {!selectedJobId && displayJobs.length > 0 && (
                <Animated.View style={[styles.bottomRightControls, animatedControlsStyle]}>
                    {/* Center on User Location - Icon Only */}
                    {location && (
                        <TouchableOpacity
                            style={styles.mapControlButton}
                            onPress={centerOnUserLocation}
                        >
                            <Navigation
                                size={20}
                                color={Colors.primary}
                            />
                        </TouchableOpacity>
                    )}

                    {/* Optimize Route Button - Icon Only */}
                    {location && displayJobs.length > 0 && (
                        <TouchableOpacity
                            style={[
                                styles.mapControlButton,
                                isRouteOptimized(selectedDate) && styles.mapControlButtonActive
                            ]}
                            onPress={optimizeRoute}
                        >
                            <Zap
                                size={20}
                                color={isRouteOptimized(selectedDate) ? Colors.success : Colors.primary}
                            />
                        </TouchableOpacity>
                    )}

                    {/* Satellite View Toggle Button - Icon Only */}
                    <TouchableOpacity
                        style={[
                            styles.mapControlButton,
                            mapType === 'satellite' && styles.mapControlButtonActive
                        ]}
                        onPress={toggleMapType}
                    >
                        <Layers
                            size={20}
                            color={mapType === 'satellite' ? Colors.success : Colors.primary}
                        />
                    </TouchableOpacity>
<<<<<<< HEAD


=======
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3
                </Animated.View>
            )}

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

<<<<<<< HEAD
            {/* Schedule Drawer */}
            {/* Overlay */}
            {isScheduleOpen && (
                <TouchableOpacity
                    style={styles.drawerOverlay}
                    activeOpacity={1}
                    onPress={() => setIsScheduleOpen(false)}
                />
            )}

            {/* Drawer */}
            <Animated.View style={[styles.scheduleDrawer, animatedDrawerStyle]}>
                <View style={styles.drawerHeader}>
                    <Text style={styles.drawerTitle}>Schedule</Text>
                    <TouchableOpacity onPress={() => setIsScheduleOpen(false)} style={styles.closeDrawerButton}>
                        <X size={24} color={Colors.text} />
                    </TouchableOpacity>
                </View>

                {displayJobs.length > 0 ? (
                    <ScrollView
                        style={styles.jobList}
                        contentContainerStyle={styles.jobListContent}
                        showsVerticalScrollIndicator={false}
                    >
                        {displayJobs.map((job, index) => {
                            const customer = getCustomerById(job.customerId);
                            if (!customer) return null;

                            const ServiceIcon = getServiceIcon(customer.serviceType);

                            return (
                                <TouchableOpacity
                                    key={job.id}
                                    style={styles.jobListItem}
                                    onPress={() => {
                                        handleJobSelect(job.id);
                                        setIsScheduleOpen(false);
                                    }}
                                >
                                    <View style={styles.jobListLeft}>
                                        <View style={[styles.jobListIndex, { backgroundColor: getStatusColor(job.status) }]}>
                                            <Text style={styles.jobListIndexText}>{index + 1}</Text>
                                        </View>
                                        <View style={styles.jobListInfo}>
                                            <Text style={styles.jobListName}>{customer.name}</Text>
                                            <View style={styles.jobListMeta}>
                                                <ServiceIcon size={12} color={Colors.textSecondary} />
                                                <Text style={styles.jobListMetaText}>{customer.serviceType}</Text>
                                                <Clock size={12} color={Colors.textSecondary} />
                                                <Text style={styles.jobListMetaText}>{job.time}</Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={[styles.jobListStatus, { backgroundColor: getStatusColor(job.status) + '20' }]}>
                                        <Text style={[styles.jobListStatusText, { color: getStatusColor(job.status) }]}>
                                            {job.status}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                ) : (
                    <View style={styles.emptyDrawerState}>
                        <Calendar size={48} color={Colors.textSecondary + '40'} />
                        <Text style={styles.emptyDrawerText}>No jobs for this day</Text>
                    </View>
                )}
            </Animated.View>
=======
            {/* Job List Bottom Sheet */}
            {displayJobs.length > 0 && !selectedJobId && (
                <GestureDetector gesture={sheetGesture}>
                    <Animated.View style={[styles.bottomSheet, animatedSheetStyle]}>
                        {/* Handle Bar */}
                        <View style={styles.sheetHandleContainer}>
                            <View style={styles.sheetHandle} />
                        </View>

                        {/* Job List */}
                        <ScrollView
                            style={styles.jobList}
                            contentContainerStyle={styles.jobListContent}
                            showsVerticalScrollIndicator={false}
                        >
                            {displayJobs.map((job, index) => {
                                const customer = getCustomerById(job.customerId);
                                if (!customer) return null;

                                const ServiceIcon = getServiceIcon(customer.serviceType);

                                return (
                                    <TouchableOpacity
                                        key={job.id}
                                        style={styles.jobListItem}
                                        onPress={() => handleJobSelect(job.id)}
                                    >
                                        <View style={styles.jobListLeft}>
                                            <View style={[styles.jobListIndex, { backgroundColor: getStatusColor(job.status) }]}>
                                                <Text style={styles.jobListIndexText}>{index + 1}</Text>
                                            </View>
                                            <View style={styles.jobListInfo}>
                                                <Text style={styles.jobListName}>{customer.name}</Text>
                                                <View style={styles.jobListMeta}>
                                                    <ServiceIcon size={12} color={Colors.textSecondary} />
                                                    <Text style={styles.jobListMetaText}>{customer.serviceType}</Text>
                                                    <Clock size={12} color={Colors.textSecondary} />
                                                    <Text style={styles.jobListMetaText}>{job.time}</Text>
                                                </View>
                                            </View>
                                        </View>
                                        <View style={[styles.jobListStatus, { backgroundColor: getStatusColor(job.status) + '20' }]}>
                                            <Text style={[styles.jobListStatusText, { color: getStatusColor(job.status) }]}>
                                                {job.status}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </Animated.View>
                </GestureDetector>
            )}
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3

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
        minHeight: 36,
        position: 'relative',
<<<<<<< HEAD
=======
    },
    headerSpacer: {
        width: 62,
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3
    },
    headerSpacer: {
        width: 10,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    monthCenterContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },

    monthButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceHighlight,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        zIndex: 1,
    },
    monthText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
        marginRight: 4,
    },
    headerScheduleButton: {
        padding: 8,
        backgroundColor: Colors.surfaceHighlight,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    todayButton: {
        backgroundColor: Colors.primary + '20',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        zIndex: 1,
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
    jobCountBadgeHeader: {
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: [{ translateX: -70 }, { translateY: -13 }],
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary + '15',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        gap: 4,
    },
    jobCountTextHeader: {
        fontSize: 13,
        fontWeight: '700',
        color: Colors.primary,
    },
    bottomRightControls: {
<<<<<<< HEAD
=======
        position: 'absolute',
        bottom: 100,
        right: 16,
        gap: 10,
        zIndex: 10,
    },
    mapControlButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 4,
    },
    mapControlButtonActive: {
        backgroundColor: Colors.success + '20',
    },
    bottomSheet: {
        position: 'absolute',
        bottom: 75, // Position above tab bar with clearance
        left: 0,
        right: 0,
        height: 400,
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 10,
        zIndex: 15,
    },
    sheetHandleContainer: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    sheetHandle: {
        width: 40,
        height: 5,
        backgroundColor: Colors.border,
        borderRadius: 3,
    },
    jobList: {
        flex: 1,
    },
    jobListContent: {
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 20,
    },
    jobListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surfaceHighlight,
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
    },
    jobListLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 12,
    },
    jobListIndex: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    jobListIndexText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    jobListInfo: {
        flex: 1,
    },
    jobListName: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 4,
    },
    jobListMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    jobListMetaText: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginRight: 8,
    },
    jobListStatus: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    jobListStatusText: {
        fontSize: 11,
        fontWeight: '600',
    },
    overlay: {
>>>>>>> e539acfcabc54c3f1c8de6896b8ac5468b9852c3
        position: 'absolute',
        bottom: 70,
        right: 16,
        gap: 10,
        zIndex: 10,
    },
    mapControlButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 4,
    },
    mapControlButtonActive: {
        backgroundColor: Colors.success + '20',
    },
    scheduleDrawer: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        width: 280,
        backgroundColor: Colors.surface,
        shadowColor: '#000',
        shadowOffset: { width: -2, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 15,
        zIndex: 30,
    },
    drawerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 25,
    },
    drawerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    drawerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    closeDrawerButton: {
        padding: 4,
    },
    emptyDrawerState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    emptyDrawerText: {
        fontSize: 16,
        color: Colors.textSecondary,
    },
    jobList: {
        flex: 1,
    },
    jobListContent: {
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 20,
    },
    jobListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surfaceHighlight,
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
    },
    jobListLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 12,
    },
    jobListIndex: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    jobListIndexText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    jobListInfo: {
        flex: 1,
    },
    jobListName: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 4,
    },
    jobListMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    jobListMetaText: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginRight: 8,
    },
    jobListStatus: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    jobListStatusText: {
        fontSize: 11,
        fontWeight: '600',
    },
    overlay: {
        position: 'absolute',
        bottom: 30, // Detach from bottom
        left: 16,   // Detach from left
        right: 16,  // Detach from right
    },
    emptyState: {
        position: 'absolute',
        bottom: 70,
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
        borderRadius: 20, // Full radius for floating look
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 10,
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
