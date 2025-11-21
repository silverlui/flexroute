import Colors from '@/constants/Colors';
import { CURRENT_USER, MOCK_WEATHER, WeatherForecast } from '@/constants/MockData';
import { useJobs } from '@/context/JobsContext';
import { useUserLocation } from '@/hooks/useUserLocation';
import { analyzeRouteForReschedule, RouteAnalysis } from '@/services/GeminiService';
import { fetchWeatherForecast } from '@/services/WeatherService';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ScheduleScreen() {
    const router = useRouter();
    const { getJobsByDate, setNavigateToJobId, customers, getCustomerById } = useJobs();
    const [forecast, setForecast] = useState<WeatherForecast[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [routeAnalysis, setRouteAnalysis] = useState<RouteAnalysis | null>(null);
    const [analysisLoading, setAnalysisLoading] = useState(false);
    const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
    const [selectedJobForReschedule, setSelectedJobForReschedule] = useState<string | null>(null);
    const [jobDetailsVisible, setJobDetailsVisible] = useState(false);
    const [selectedJobForDetails, setSelectedJobForDetails] = useState<string | null>(null);
    const { location, errorMsg } = useUserLocation();

    // Get today's date
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Get today's jobs from shared context
    const todaysJobs = useMemo(() => {
        return getJobsByDate(todayString);
    }, [todayString, getJobsByDate]);

    // Calculate stats
    const stats = useMemo(() => {
        const completed = todaysJobs.filter(j => j.status === 'Completed').length;
        const inProgress = todaysJobs.filter(j => j.status === 'In Progress').length;
        const scheduled = todaysJobs.filter(j => j.status === 'Scheduled').length;

        // Calculate total estimated time remaining
        let totalMinutes = 0;
        todaysJobs.forEach(job => {
            if (job.status !== 'Completed') {
                const duration = job.predictedDuration;
                const hours = duration.match(/(\d+)h/);
                const mins = duration.match(/(\d+)m/);
                if (hours) totalMinutes += parseInt(hours[1]) * 60;
                if (mins) totalMinutes += parseInt(mins[1]);
            }
        });

        const hoursRemaining = Math.floor(totalMinutes / 60);
        const minsRemaining = totalMinutes % 60;

        return {
            total: todaysJobs.length,
            completed,
            inProgress,
            scheduled,
            timeRemaining: hoursRemaining > 0
                ? `${hoursRemaining}h ${minsRemaining}m`
                : `${minsRemaining}m`
        };
    }, [todaysJobs]);

    // Find next job (first scheduled or in-progress job)
    const nextJob = useMemo(() => {
        return todaysJobs.find(j => j.status === 'Scheduled' || j.status === 'In Progress');
    }, [todaysJobs]);

    // Get sophisticated greeting based on time and context
    const greeting = useMemo(() => {
        const hour = today.getHours();
        const firstName = CURRENT_USER.firstName;
        const jobCount = todaysJobs.length;
        const completedCount = stats.completed;
        const remainingCount = jobCount - completedCount;

        // Time-based prefix
        let timeGreeting = '';
        if (hour < 12) timeGreeting = 'Good morning';
        else if (hour < 17) timeGreeting = 'Good afternoon';
        else timeGreeting = 'Good evening';

        // Context-based message
        if (jobCount === 0) {
            return `${timeGreeting}, ${firstName}`;
        } else if (completedCount === jobCount) {
            return `Great work, ${firstName}!`;
        } else if (completedCount > 0) {
            return `Keep it up, ${firstName}`;
        } else if (hour < 9) {
            return `Ready to go, ${firstName}?`;
        } else {
            return `${timeGreeting}, ${firstName}`;
        }
    }, [todaysJobs, stats.completed]);

    // Format today's date
    const formattedDate = today.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    const loadForecast = async () => {
        let weatherData: WeatherForecast[] = [];

        if (location) {
            const data = await fetchWeatherForecast(location.lat, location.lon);
            if (data.length > 0) {
                weatherData = data;
            } else {
                weatherData = MOCK_WEATHER;
            }
        } else {
            // No location available, use mock data
            weatherData = MOCK_WEATHER;
        }

        setForecast(weatherData);
        setLoading(false);
        setRefreshing(false);

        // Analyze route for reschedule recommendations
        setAnalysisLoading(true);
        try {
            const analysis = await analyzeRouteForReschedule(todaysJobs, weatherData[0] || null);
            setRouteAnalysis(analysis);
        } catch (error) {
            console.error('Failed to analyze route:', error);
        }
        setAnalysisLoading(false);
    };

    const handleReschedule = (jobId: string) => {
        setSelectedJobForReschedule(jobId);
        setRescheduleModalVisible(true);
    };

    const confirmReschedule = (days: number) => {
        if (!selectedJobForReschedule) return;

        const job = todaysJobs.find(j => j.id === selectedJobForReschedule);
        const customer = getCustomerById(job?.customerId || '');

        // In a real app, this would update the job date
        const newDate = new Date(today);
        newDate.setDate(newDate.getDate() + days);
        const newDateStr = newDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

        Alert.alert(
            'Job Rescheduled',
            `${customer?.name}'s ${customer?.serviceType} service has been moved to ${newDateStr}`,
            [{ text: 'OK' }]
        );

        // Remove from reschedule recommendations
        if (routeAnalysis) {
            setRouteAnalysis({
                ...routeAnalysis,
                rescheduleJobs: routeAnalysis.rescheduleJobs.filter(r => r.jobId !== selectedJobForReschedule)
            });
        }

        setRescheduleModalVisible(false);
        setSelectedJobForReschedule(null);
    };

    const dismissRecommendation = (jobId: string) => {
        if (routeAnalysis) {
            setRouteAnalysis({
                ...routeAnalysis,
                rescheduleJobs: routeAnalysis.rescheduleJobs.filter(r => r.jobId !== jobId)
            });
        }
    };

    const openJobDetails = (jobId: string) => {
        setSelectedJobForDetails(jobId);
        setJobDetailsVisible(true);
    };

    const viewJobOnMap = () => {
        if (selectedJobForDetails) {
            setNavigateToJobId(selectedJobForDetails);
            setJobDetailsVisible(false);
            router.push('/map');
        }
    };

    useEffect(() => {
        if (location || errorMsg) {
            loadForecast();
        }
    }, [location, errorMsg]);

    const onRefresh = () => {
        setRefreshing(true);
        loadForecast();
    };

    const getWeatherIcon = (condition: string) => {
        switch (condition) {
            case 'Sunny': return 'sunny';
            case 'Cloudy': return 'cloud';
            case 'Rain': return 'rainy';
            case 'Storm': return 'thunderstorm';
            default: return 'partly-sunny';
        }
    };

    const getWeatherColor = (condition: string) => {
        switch (condition) {
            case 'Sunny': return Colors.warning;
            case 'Cloudy': return Colors.textSecondary;
            case 'Rain': return Colors.info;
            case 'Storm': return Colors.error;
            default: return Colors.textSecondary;
        }
    };

    const getServiceIcon = (serviceType: string) => {
        switch (serviceType) {
            case 'Pool': return 'water';
            case 'Lawn': return 'leaf';
            case 'HVAC': return 'construct';
            default: return 'briefcase';
        }
    };

    const currentWeather = forecast[0];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={Colors.primary}
                    />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.greeting}>{greeting}</Text>
                    <Text style={styles.date}>{formattedDate}</Text>
                </View>

                {/* Quick Stats */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: Colors.primary + '20' }]}>
                            <Ionicons name="briefcase" size={20} color={Colors.primary} />
                        </View>
                        <Text style={styles.statValue}>{stats.total}</Text>
                        <Text style={styles.statLabel}>Jobs</Text>
                    </View>
                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: Colors.success + '20' }]}>
                            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                        </View>
                        <Text style={styles.statValue}>{stats.completed}</Text>
                        <Text style={styles.statLabel}>Done</Text>
                    </View>
                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: Colors.warning + '20' }]}>
                            <Ionicons name="time" size={20} color={Colors.warning} />
                        </View>
                        <Text style={styles.statValue}>{stats.timeRemaining}</Text>
                        <Text style={styles.statLabel}>Remaining</Text>
                    </View>
                </View>

                {/* Weather Section */}
                {loading ? (
                    <View style={styles.weatherLoading}>
                        <ActivityIndicator color={Colors.primary} />
                    </View>
                ) : currentWeather && (
                    <View style={styles.weatherSection}>
                        <View style={styles.currentWeather}>
                            <View style={styles.weatherMain}>
                                <Ionicons
                                    name={getWeatherIcon(currentWeather.condition)}
                                    size={48}
                                    color={getWeatherColor(currentWeather.condition)}
                                />
                                <View style={styles.weatherInfo}>
                                    <Text style={styles.temperature}>{currentWeather.temp}°</Text>
                                    <Text style={styles.condition}>{currentWeather.condition}</Text>
                                </View>
                            </View>
                            <View style={styles.weatherDetails}>
                                {currentWeather.locationName && (
                                    <View style={styles.weatherDetail}>
                                        <Ionicons name="location" size={14} color={Colors.textSecondary} />
                                        <Text style={styles.weatherDetailText}>{currentWeather.locationName}</Text>
                                    </View>
                                )}
                                {currentWeather.precipitationChance > 0 && (
                                    <View style={styles.weatherDetail}>
                                        <Ionicons name="water" size={14} color={Colors.info} />
                                        <Text style={styles.weatherDetailText}>{currentWeather.precipitationChance}% rain</Text>
                                    </View>
                                )}
                            </View>
                        </View>

                        {/* Forecast Strip */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.forecastStrip}>
                            {forecast.slice(1).map((day, index) => (
                                <View key={index} style={styles.forecastDay}>
                                    <Text style={styles.forecastDayName}>{day.date}</Text>
                                    <Ionicons
                                        name={getWeatherIcon(day.condition)}
                                        size={20}
                                        color={getWeatherColor(day.condition)}
                                    />
                                    <Text style={styles.forecastTemp}>{day.temp}°</Text>
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* Weather Alert & Reschedule Section */}
                {analysisLoading ? (
                    <View style={styles.analysisLoading}>
                        <ActivityIndicator size="small" color={Colors.secondary} />
                        <Text style={styles.analysisLoadingText}>Analyzing weather impacts...</Text>
                    </View>
                ) : routeAnalysis && routeAnalysis.rescheduleJobs.length > 0 && (
                    <View style={styles.rescheduleSection}>
                        <View style={styles.rescheduleHeader}>
                            <View style={styles.rescheduleIconContainer}>
                                <Ionicons name="alert-circle" size={20} color={Colors.warning} />
                            </View>
                            <View style={styles.rescheduleHeaderText}>
                                <Text style={styles.rescheduleTitle}>Weather Alert</Text>
                                <Text style={styles.rescheduleSummary}>{routeAnalysis.summary}</Text>
                            </View>
                        </View>

                        <View style={styles.affectedJobsList}>
                            {routeAnalysis.rescheduleJobs.map((recommendation) => {
                                const job = todaysJobs.find(j => j.id === recommendation.jobId);
                                const customer = getCustomerById(job?.customerId || '');
                                if (!job || !customer) return null;

                                return (
                                    <View key={recommendation.jobId} style={[
                                        styles.affectedJobCard,
                                        recommendation.priority === 'high' && styles.affectedJobCardHigh
                                    ]}>
                                        <View style={styles.affectedJobInfo}>
                                            <View style={styles.affectedJobHeader}>
                                                <Ionicons
                                                    name={getServiceIcon(customer.serviceType) as any}
                                                    size={16}
                                                    color={recommendation.priority === 'high' ? Colors.error : Colors.warning}
                                                />
                                                <Text style={styles.affectedJobName}>{customer.name}</Text>
                                                <Text style={styles.affectedJobTime}>{job.time}</Text>
                                            </View>
                                            <Text style={styles.affectedJobReason}>{recommendation.reason}</Text>
                                        </View>
                                        <View style={styles.affectedJobActions}>
                                            <TouchableOpacity
                                                style={styles.rescheduleButton}
                                                onPress={() => handleReschedule(recommendation.jobId)}
                                            >
                                                <Ionicons name="calendar" size={16} color="#fff" />
                                                <Text style={styles.rescheduleButtonText}>Reschedule</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={styles.dismissButton}
                                                onPress={() => dismissRecommendation(recommendation.jobId)}
                                            >
                                                <Ionicons name="close" size={18} color={Colors.textSecondary} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                )}

                {/* Next Job Highlight */}
                {nextJob && (
                    <View style={styles.nextJobSection}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Next Up</Text>
                            {nextJob.status === 'In Progress' && (
                                <View style={styles.inProgressBadge}>
                                    <View style={styles.liveDot} />
                                    <Text style={styles.inProgressText}>In Progress</Text>
                                </View>
                            )}
                        </View>
                        <TouchableOpacity
                            style={styles.nextJobCard}
                            onPress={() => openJobDetails(nextJob.id)}
                            activeOpacity={0.7}
                        >
                            {(() => {
                                const customer = getCustomerById(nextJob.customerId);
                                if (!customer) return null;
                                return (
                                    <>
                                        <View style={styles.nextJobHeader}>
                                            <View style={[styles.serviceIconContainer, { backgroundColor: Colors.primary + '20' }]}>
                                                <Ionicons
                                                    name={getServiceIcon(customer.serviceType)}
                                                    size={24}
                                                    color={Colors.primary}
                                                />
                                            </View>
                                            <View style={styles.nextJobInfo}>
                                                <Text style={styles.nextJobCustomer}>{customer.name}</Text>
                                                <Text style={styles.nextJobAddress}>{customer.address}</Text>
                                            </View>
                                            <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
                                        </View>
                                        <View style={styles.nextJobMeta}>
                                            <View style={styles.nextJobMetaItem}>
                                                <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
                                                <Text style={styles.nextJobMetaText}>{nextJob.time}</Text>
                                            </View>
                                            <View style={styles.nextJobMetaItem}>
                                                <Ionicons name="hourglass-outline" size={14} color={Colors.textSecondary} />
                                                <Text style={styles.nextJobMetaText}>{nextJob.predictedDuration}</Text>
                                            </View>
                                            <View style={[styles.serviceBadge, { backgroundColor: Colors.surfaceHighlight }]}>
                                                <Text style={styles.serviceBadgeText}>{customer.serviceType}</Text>
                                            </View>
                                        </View>
                                        {nextJob.weatherImpact !== 'None' && (
                                            <View style={[
                                                styles.weatherAlert,
                                                nextJob.weatherImpact === 'High'
                                                    ? styles.weatherAlertHigh
                                                    : styles.weatherAlertLow
                                            ]}>
                                                <Ionicons
                                                    name="alert-circle"
                                                    size={14}
                                                    color={nextJob.weatherImpact === 'High' ? Colors.error : Colors.warning}
                                                />
                                                <Text style={[
                                                    styles.weatherAlertText,
                                                    { color: nextJob.weatherImpact === 'High' ? Colors.error : Colors.warning }
                                                ]}>
                                                    {nextJob.weatherNote || `${nextJob.weatherImpact} weather impact`}
                                                </Text>
                                            </View>
                                        )}
                                    </>
                                );
                            })()}
                        </TouchableOpacity>
                    </View>
                )}

                {/* Today's Jobs */}
                <View style={styles.jobsSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Today's Schedule</Text>
                        <TouchableOpacity onPress={() => router.push('/map')}>
                            <Text style={styles.seeAllText}>View Map</Text>
                        </TouchableOpacity>
                    </View>

                    {todaysJobs.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="calendar-outline" size={48} color={Colors.textSecondary} />
                            <Text style={styles.emptyStateTitle}>No jobs scheduled</Text>
                            <Text style={styles.emptyStateText}>Enjoy your day off!</Text>
                        </View>
                    ) : (
                        todaysJobs.map((job, index) => {
                            const customer = getCustomerById(job.customerId);
                            if (!customer) return null;

                            const isCompleted = job.status === 'Completed';
                            const isInProgress = job.status === 'In Progress';
                            const isNext = nextJob?.id === job.id;

                            return (
                                <TouchableOpacity
                                    key={job.id}
                                    style={[
                                        styles.jobCard,
                                        isCompleted && styles.jobCardCompleted,
                                        isNext && styles.jobCardNext
                                    ]}
                                    onPress={() => openJobDetails(job.id)}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.jobTimeColumn}>
                                        <Text style={[
                                            styles.jobTime,
                                            isCompleted && styles.jobTimeCompleted
                                        ]}>
                                            {job.time}
                                        </Text>
                                        <View style={[
                                            styles.statusDot,
                                            isCompleted && styles.statusDotCompleted,
                                            isInProgress && styles.statusDotInProgress
                                        ]} />
                                    </View>
                                    <View style={styles.jobContent}>
                                        <View style={styles.jobMainRow}>
                                            <Text style={[
                                                styles.jobCustomerName,
                                                isCompleted && styles.jobTextCompleted
                                            ]}>
                                                {customer.name}
                                            </Text>
                                            <View style={[
                                                styles.jobServiceBadge,
                                                { backgroundColor: Colors.surfaceHighlight }
                                            ]}>
                                                <Ionicons
                                                    name={getServiceIcon(customer.serviceType)}
                                                    size={12}
                                                    color={isCompleted ? Colors.textSecondary : Colors.primary}
                                                />
                                            </View>
                                        </View>
                                        <Text style={[
                                            styles.jobDuration,
                                            isCompleted && styles.jobTextCompleted
                                        ]}>
                                            {job.predictedDuration}
                                        </Text>
                                    </View>
                                    {isCompleted && (
                                        <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                                    )}
                                </TouchableOpacity>
                            );
                        })
                    )}
                </View>
            </ScrollView>

            {/* Reschedule Modal */}
            <Modal
                visible={rescheduleModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setRescheduleModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Reschedule Job</Text>
                            <TouchableOpacity onPress={() => setRescheduleModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {(() => {
                            const job = todaysJobs.find(j => j.id === selectedJobForReschedule);
                            const customer = getCustomerById(job?.customerId || '');
                            if (!job || !customer) return null;

                            return (
                                <View style={styles.modalJobInfo}>
                                    <Text style={styles.modalJobName}>{customer.name}</Text>
                                    <Text style={styles.modalJobService}>{customer.serviceType} Service</Text>
                                </View>
                            );
                        })()}

                        <Text style={styles.modalSubtitle}>Select new date:</Text>

                        <View style={styles.dateOptions}>
                            <TouchableOpacity
                                style={styles.dateOption}
                                onPress={() => confirmReschedule(1)}
                            >
                                <Text style={styles.dateOptionDay}>Tomorrow</Text>
                                <Text style={styles.dateOptionDate}>
                                    {new Date(Date.now() + 86400000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.dateOption}
                                onPress={() => confirmReschedule(2)}
                            >
                                <Text style={styles.dateOptionDay}>In 2 days</Text>
                                <Text style={styles.dateOptionDate}>
                                    {new Date(Date.now() + 172800000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.dateOption}
                                onPress={() => confirmReschedule(7)}
                            >
                                <Text style={styles.dateOptionDay}>Next week</Text>
                                <Text style={styles.dateOptionDate}>
                                    {new Date(Date.now() + 604800000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => setRescheduleModalVisible(false)}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Job Details Modal */}
            <Modal
                visible={jobDetailsVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setJobDetailsVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.jobDetailsContent}>
                        {(() => {
                            const job = todaysJobs.find(j => j.id === selectedJobForDetails);
                            const customer = getCustomerById(job?.customerId || '');
                            if (!job || !customer) return null;

                            return (
                                <>
                                    <View style={styles.jobDetailsHeader}>
                                        <View style={[styles.jobDetailsIconContainer, { backgroundColor: Colors.primary + '20' }]}>
                                            <Ionicons
                                                name={getServiceIcon(customer.serviceType)}
                                                size={28}
                                                color={Colors.primary}
                                            />
                                        </View>
                                        <TouchableOpacity onPress={() => setJobDetailsVisible(false)}>
                                            <Ionicons name="close" size={24} color={Colors.textSecondary} />
                                        </TouchableOpacity>
                                    </View>

                                    <Text style={styles.jobDetailsName}>{customer.name}</Text>
                                    <Text style={styles.jobDetailsService}>{customer.serviceType} Service</Text>

                                    {/* Status Badge */}
                                    <View style={[
                                        styles.jobDetailsStatusBadge,
                                        job.status === 'Completed' && { backgroundColor: Colors.success + '20' },
                                        job.status === 'In Progress' && { backgroundColor: Colors.warning + '20' },
                                        job.status === 'Scheduled' && { backgroundColor: Colors.primary + '20' }
                                    ]}>
                                        <Ionicons
                                            name={
                                                job.status === 'Completed' ? 'checkmark-circle' :
                                                job.status === 'In Progress' ? 'time' : 'calendar'
                                            }
                                            size={16}
                                            color={
                                                job.status === 'Completed' ? Colors.success :
                                                job.status === 'In Progress' ? Colors.warning : Colors.primary
                                            }
                                        />
                                        <Text style={[
                                            styles.jobDetailsStatusText,
                                            { color: job.status === 'Completed' ? Colors.success :
                                                job.status === 'In Progress' ? Colors.warning : Colors.primary }
                                        ]}>
                                            {job.status}
                                        </Text>
                                    </View>

                                    {/* Details List */}
                                    <View style={styles.jobDetailsList}>
                                        <View style={styles.jobDetailsItem}>
                                            <Ionicons name="location-outline" size={20} color={Colors.textSecondary} />
                                            <Text style={styles.jobDetailsItemText}>{customer.address}</Text>
                                        </View>
                                        <View style={styles.jobDetailsItem}>
                                            <Ionicons name="time-outline" size={20} color={Colors.textSecondary} />
                                            <Text style={styles.jobDetailsItemText}>{job.time}</Text>
                                        </View>
                                        <View style={styles.jobDetailsItem}>
                                            <Ionicons name="hourglass-outline" size={20} color={Colors.textSecondary} />
                                            <Text style={styles.jobDetailsItemText}>{job.predictedDuration} estimated</Text>
                                        </View>
                                        {job.weatherImpact !== 'None' && (
                                            <View style={styles.jobDetailsItem}>
                                                <Ionicons
                                                    name="alert-circle-outline"
                                                    size={20}
                                                    color={job.weatherImpact === 'High' ? Colors.error : Colors.warning}
                                                />
                                                <Text style={[
                                                    styles.jobDetailsItemText,
                                                    { color: job.weatherImpact === 'High' ? Colors.error : Colors.warning }
                                                ]}>
                                                    {job.weatherNote || `${job.weatherImpact} weather impact`}
                                                </Text>
                                            </View>
                                        )}
                                        {customer.notes && (
                                            <View style={styles.jobDetailsItem}>
                                                <Ionicons name="document-text-outline" size={20} color={Colors.textSecondary} />
                                                <Text style={styles.jobDetailsItemText}>{customer.notes}</Text>
                                            </View>
                                        )}
                                    </View>

                                    {/* Action Buttons */}
                                    <View style={styles.jobDetailsActions}>
                                        <TouchableOpacity
                                            style={styles.viewOnMapButton}
                                            onPress={viewJobOnMap}
                                        >
                                            <Ionicons name="map" size={20} color="#fff" />
                                            <Text style={styles.viewOnMapText}>View on Map</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.jobDetailsCloseButton}
                                            onPress={() => setJobDetailsVisible(false)}
                                        >
                                            <Text style={styles.jobDetailsCloseText}>Close</Text>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            );
                        })()}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 32,
    },
    header: {
        marginTop: 8,
        marginBottom: 20,
    },
    greeting: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
    },
    date: {
        fontSize: 15,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    statLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    weatherLoading: {
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
    },
    weatherSection: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },
    currentWeather: {
        marginBottom: 16,
    },
    weatherMain: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    weatherInfo: {
        marginLeft: 16,
    },
    temperature: {
        fontSize: 36,
        fontWeight: 'bold',
        color: Colors.text,
    },
    condition: {
        fontSize: 16,
        color: Colors.textSecondary,
    },
    weatherDetails: {
        flexDirection: 'row',
        gap: 16,
    },
    weatherDetail: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    weatherDetailText: {
        fontSize: 13,
        color: Colors.textSecondary,
    },
    forecastStrip: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    forecastDay: {
        alignItems: 'center',
        marginRight: 20,
        minWidth: 50,
    },
    forecastDayName: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 8,
    },
    forecastTemp: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
        marginTop: 8,
    },
    analysisLoading: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: 16,
        marginBottom: 20,
    },
    analysisLoadingText: {
        fontSize: 13,
        color: Colors.textSecondary,
    },
    rescheduleSection: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: Colors.warning + '40',
    },
    rescheduleHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    rescheduleIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: Colors.warning + '20',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    rescheduleHeaderText: {
        flex: 1,
    },
    rescheduleTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    rescheduleSummary: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    affectedJobsList: {
        gap: 10,
    },
    affectedJobCard: {
        backgroundColor: Colors.warning + '10',
        borderRadius: 12,
        padding: 12,
        borderLeftWidth: 3,
        borderLeftColor: Colors.warning,
    },
    affectedJobCardHigh: {
        backgroundColor: Colors.error + '10',
        borderLeftColor: Colors.error,
    },
    affectedJobInfo: {
        marginBottom: 10,
    },
    affectedJobHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    affectedJobName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
    },
    affectedJobTime: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    affectedJobReason: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginLeft: 24,
    },
    affectedJobActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    rescheduleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        gap: 6,
        flex: 1,
        justifyContent: 'center',
    },
    rescheduleButtonText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
    dismissButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: Colors.surfaceHighlight,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        paddingBottom: 40,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    modalJobInfo: {
        backgroundColor: Colors.background,
        padding: 12,
        borderRadius: 12,
        marginBottom: 16,
    },
    modalJobName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    modalJobService: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    modalSubtitle: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.textSecondary,
        marginBottom: 12,
    },
    dateOptions: {
        gap: 8,
        marginBottom: 16,
    },
    dateOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: Colors.background,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    dateOptionDay: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.text,
    },
    dateOptionDate: {
        fontSize: 13,
        color: Colors.textSecondary,
    },
    cancelButton: {
        alignItems: 'center',
        padding: 14,
    },
    cancelButtonText: {
        fontSize: 15,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    nextJobSection: {
        marginBottom: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
    },
    inProgressBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.error + '20',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.error,
        marginRight: 6,
    },
    inProgressText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.error,
    },
    seeAllText: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: '500',
    },
    nextJobCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.primary + '40',
    },
    nextJobHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    serviceIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nextJobInfo: {
        flex: 1,
        marginLeft: 12,
    },
    nextJobCustomer: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    nextJobAddress: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    nextJobMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    nextJobMetaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    nextJobMetaText: {
        fontSize: 13,
        color: Colors.textSecondary,
    },
    serviceBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    serviceBadgeText: {
        fontSize: 11,
        fontWeight: '600',
        color: Colors.text,
    },
    weatherAlert: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    weatherAlertHigh: {},
    weatherAlertLow: {},
    weatherAlertText: {
        fontSize: 12,
        fontWeight: '500',
    },
    jobsSection: {
        marginBottom: 20,
    },
    emptyState: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
    },
    emptyStateTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
        marginTop: 12,
    },
    emptyStateText: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    jobCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
    },
    jobCardCompleted: {
        opacity: 0.6,
    },
    jobCardNext: {
        borderWidth: 1,
        borderColor: Colors.primary + '40',
    },
    jobTimeColumn: {
        alignItems: 'center',
        width: 60,
    },
    jobTime: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.text,
    },
    jobTimeCompleted: {
        color: Colors.textSecondary,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.primary,
        marginTop: 6,
    },
    statusDotCompleted: {
        backgroundColor: Colors.success,
    },
    statusDotInProgress: {
        backgroundColor: Colors.warning,
    },
    jobContent: {
        flex: 1,
        marginLeft: 12,
    },
    jobMainRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    jobCustomerName: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.text,
    },
    jobTextCompleted: {
        color: Colors.textSecondary,
    },
    jobServiceBadge: {
        width: 24,
        height: 24,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    jobDuration: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    // Job Details Modal styles
    jobDetailsContent: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        paddingBottom: 40,
    },
    jobDetailsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    jobDetailsIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    jobDetailsName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },
    jobDetailsService: {
        fontSize: 15,
        color: Colors.textSecondary,
        marginTop: 4,
        marginBottom: 12,
    },
    jobDetailsStatusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 6,
        marginBottom: 20,
    },
    jobDetailsStatusText: {
        fontSize: 14,
        fontWeight: '600',
    },
    jobDetailsList: {
        gap: 12,
        marginBottom: 24,
    },
    jobDetailsItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    jobDetailsItemText: {
        flex: 1,
        fontSize: 15,
        color: Colors.text,
        lineHeight: 22,
    },
    jobDetailsActions: {
        gap: 12,
    },
    viewOnMapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    viewOnMapText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    jobDetailsCloseButton: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    jobDetailsCloseText: {
        fontSize: 15,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
});
