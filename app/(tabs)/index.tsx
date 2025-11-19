import JobCard from '@/components/JobCard';
import WeatherCard from '@/components/WeatherCard';
import Colors from '@/constants/Colors';
import { MOCK_JOBS, MOCK_WEATHER, WeatherForecast } from '@/constants/MockData';
import { useUserLocation } from '@/hooks/useUserLocation';
import { fetchWeatherForecast } from '@/services/WeatherService';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ScheduleScreen() {
    const [jobs] = useState(MOCK_JOBS);
    const [forecast, setForecast] = useState<WeatherForecast[]>([]);
    const [loading, setLoading] = useState(true);
    const { location, errorMsg } = useUserLocation();

    useEffect(() => {
        const loadForecast = async () => {
            if (location) {
                const data = await fetchWeatherForecast(location.lat, location.lon);
                if (data.length > 0) {
                    setForecast(data);
                } else {
                    setForecast(MOCK_WEATHER); // Fallback
                }
                setLoading(false);
            } else if (errorMsg) {
                const data = await fetchWeatherForecast();
                setForecast(data.length > 0 ? data : MOCK_WEATHER);
                setLoading(false);
            }
        };
        loadForecast();
    }, [location, errorMsg]);

    const handleReschedule = (jobId: string) => {
        // In a real app, this would open a modal or navigate to a reschedule screen
        alert(`Rescheduling job ${jobId}`);
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>Schedule</Text>
                    <Text style={styles.subtitle}>Today, Oct 22</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Weather Forecast</Text>
                    {loading ? (
                        <ActivityIndicator color={Colors.primary} />
                    ) : (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weatherScroll}>
                            {forecast.map((weather, index) => (
                                <WeatherCard key={index} forecast={weather} />
                            ))}
                        </ScrollView>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Upcoming Jobs</Text>
                    {jobs.map((job) => (
                        <JobCard
                            key={job.id}
                            job={job}
                            onReschedule={() => handleReschedule(job.id)}
                        />
                    ))}
                </View>
            </ScrollView>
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
    },
    header: {
        marginTop: 16,
        marginBottom: 24,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colors.text,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 12,
    },
    weatherScroll: {
        flexDirection: 'row',
    },
});
