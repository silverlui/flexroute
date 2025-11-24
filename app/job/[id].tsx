import { Colors as ColorsConstants } from '@/constants/Colors';
import { useJobs } from '@/context/JobsContext';
import { ArrowLeft, MapPin, Clock, Calendar, Hourglass, AlertCircle, FileText, Map, Settings, Droplets, Leaf, CheckCircle, PlayCircle, XCircle } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function JobDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const styles = useMemo(() => createStyles(Colors), [Colors]);

    const { jobs, getCustomerById, updateJobStatus, setNavigateToJobId } = useJobs();
    const job = jobs.find(j => j.id === id);
    const customer = job ? getCustomerById(job.customerId) : null;

    if (!job || !customer) {
        return (
            <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Job not found</Text>
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const getServiceIcon = (serviceType: string) => {
        switch (serviceType) {
            case 'Pool': return Droplets;
            case 'Lawn': return Leaf;
            case 'HVAC': return Settings;
            default: return Settings;
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Completed': return CheckCircle;
            case 'In Progress': return PlayCircle;
            case 'Scheduled': return Calendar;
            case 'Cancelled': return XCircle;
            default: return Calendar;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Completed': return Colors.success;
            case 'In Progress': return Colors.warning;
            case 'Scheduled': return Colors.primary;
            case 'Cancelled': return Colors.error;
            default: return Colors.textSecondary;
        }
    };

    const handleViewOnMap = () => {
        if (id) {
            console.log('Job Details: Navigating to map with job ID:', id);
            // Navigate to map tab with job ID parameter
            router.push({
                pathname: '/map',
                params: { jobId: id }
            });
        }
    };

    const handleStartJob = () => {
        Alert.alert(
            'Start Job',
            `Start ${customer.name}'s ${customer.serviceType} service?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Start',
                    onPress: () => {
                        updateJobStatus(job.id, 'In Progress');
                        Alert.alert('Success', 'Job started');
                    }
                }
            ]
        );
    };

    const handleCompleteJob = () => {
        Alert.alert(
            'Complete Job',
            `Mark ${customer.name}'s ${customer.serviceType} service as complete?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Complete',
                    style: 'default',
                    onPress: () => {
                        updateJobStatus(job.id, 'Completed');
                        Alert.alert('Success', 'Job completed');
                    }
                }
            ]
        );
    };

    const handleCancelJob = () => {
        Alert.alert(
            'Cancel Job',
            `Cancel ${customer.name}'s ${customer.serviceType} service?`,
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: () => {
                        updateJobStatus(job.id, 'Cancelled');
                        Alert.alert('Job Cancelled', 'The job has been cancelled');
                    }
                }
            ]
        );
    };

    const ServiceIcon = getServiceIcon(customer.serviceType);
    const StatusIcon = getStatusIcon(job.status);
    const statusColor = getStatusColor(job.status);

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
                    <ArrowLeft size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Job Details</Text>
                <View style={styles.headerButton} />
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Customer Info Card */}
                <View style={styles.customerCard}>
                    <View style={styles.avatarLarge}>
                        <Text style={styles.avatarLargeText}>{customer.name.charAt(0)}</Text>
                    </View>
                    <Text style={styles.customerName}>{customer.name}</Text>
                    <View style={styles.serviceTag}>
                        <ServiceIcon size={14} color={Colors.primary} />
                        <Text style={styles.serviceTagText}>{customer.serviceType} Service</Text>
                    </View>
                </View>

                {/* Status Badge */}
                <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                    <StatusIcon size={20} color={statusColor} />
                    <Text style={[styles.statusText, { color: statusColor }]}>{job.status}</Text>
                </View>

                {/* Job Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Job Information</Text>

                    <View style={styles.infoCard}>
                        <View style={styles.infoItem}>
                            <View style={styles.infoIcon}>
                                <Calendar size={20} color={Colors.primary} />
                            </View>
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Date</Text>
                                <Text style={styles.infoValue}>{job.date}</Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.infoItem}>
                            <View style={styles.infoIcon}>
                                <Clock size={20} color={Colors.primary} />
                            </View>
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Time</Text>
                                <Text style={styles.infoValue}>{job.time}</Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.infoItem}>
                            <View style={styles.infoIcon}>
                                <Hourglass size={20} color={Colors.primary} />
                            </View>
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Estimated Duration</Text>
                                <Text style={styles.infoValue}>{job.predictedDuration}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Weather Impact */}
                {job.weatherImpact !== 'None' && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Weather Alert</Text>
                        <View style={[
                            styles.weatherAlert,
                            job.weatherImpact === 'High' ? styles.weatherAlertHigh : styles.weatherAlertLow
                        ]}>
                            <AlertCircle
                                size={20}
                                color={job.weatherImpact === 'High' ? Colors.error : Colors.warning}
                            />
                            <View style={styles.weatherAlertContent}>
                                <Text style={[
                                    styles.weatherAlertTitle,
                                    { color: job.weatherImpact === 'High' ? Colors.error : Colors.warning }
                                ]}>
                                    {job.weatherImpact} Weather Impact
                                </Text>
                                <Text style={styles.weatherAlertText}>
                                    {job.weatherNote || 'Weather conditions may affect this job'}
                                </Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Location Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Location</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoItem}>
                            <View style={styles.infoIcon}>
                                <MapPin size={20} color={Colors.primary} />
                            </View>
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Address</Text>
                                <Text style={styles.infoValue}>{customer.address}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Customer Notes */}
                {customer.notes && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Notes</Text>
                        <View style={styles.notesCard}>
                            <FileText size={18} color={Colors.textSecondary} />
                            <Text style={styles.notesText}>{customer.notes}</Text>
                        </View>
                    </View>
                )}

                {/* Action Buttons */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.actionButtonSecondary, { marginBottom: 12 }]}
                        onPress={handleViewOnMap}
                    >
                        <Map size={20} color={Colors.primary} />
                        <Text style={[styles.actionButtonText, { color: Colors.primary }]}>
                            View on Map
                        </Text>
                    </TouchableOpacity>

                    {job.status === 'Scheduled' && (
                        <TouchableOpacity
                            style={[styles.actionButton, styles.actionButtonPrimary]}
                            onPress={handleStartJob}
                        >
                            <PlayCircle size={20} color="#fff" />
                            <Text style={styles.actionButtonTextPrimary}>Start Job</Text>
                        </TouchableOpacity>
                    )}

                    {job.status === 'In Progress' && (
                        <TouchableOpacity
                            style={[styles.actionButton, styles.actionButtonSuccess]}
                            onPress={handleCompleteJob}
                        >
                            <CheckCircle size={20} color="#fff" />
                            <Text style={styles.actionButtonTextPrimary}>Complete Job</Text>
                        </TouchableOpacity>
                    )}

                    {(job.status === 'Scheduled' || job.status === 'In Progress') && (
                        <TouchableOpacity
                            style={[styles.actionButton, styles.actionButtonDanger]}
                            onPress={handleCancelJob}
                        >
                            <XCircle size={20} color={Colors.error} />
                            <Text style={[styles.actionButtonText, { color: Colors.error }]}>
                                Cancel Job
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const createStyles = (Colors: typeof ColorsConstants.light) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 18,
        color: Colors.error,
        marginBottom: 20,
    },
    backButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    headerButton: {
        padding: 8,
        width: 40,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
    },
    scrollView: {
        flex: 1,
    },
    customerCard: {
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 16,
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    avatarLarge: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarLargeText: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
    },
    customerName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 8,
    },
    serviceTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary + '15',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 6,
    },
    serviceTagText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.primary,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginHorizontal: 16,
        marginVertical: 16,
        borderRadius: 12,
        gap: 8,
    },
    statusText: {
        fontSize: 16,
        fontWeight: '600',
    },
    section: {
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 12,
    },
    infoCard: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 4,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    infoIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 16,
        fontWeight: '500',
        color: Colors.text,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginHorizontal: 12,
    },
    weatherAlert: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 16,
        borderRadius: 12,
        gap: 12,
    },
    weatherAlertHigh: {
        backgroundColor: Colors.error + '15',
        borderWidth: 1,
        borderColor: Colors.error + '40',
    },
    weatherAlertLow: {
        backgroundColor: Colors.warning + '15',
        borderWidth: 1,
        borderColor: Colors.warning + '40',
    },
    weatherAlertContent: {
        flex: 1,
    },
    weatherAlertTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    weatherAlertText: {
        fontSize: 14,
        color: Colors.textSecondary,
        lineHeight: 20,
    },
    notesCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 16,
        gap: 12,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    notesText: {
        flex: 1,
        fontSize: 15,
        color: Colors.text,
        lineHeight: 22,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        gap: 8,
    },
    actionButtonSecondary: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    actionButtonPrimary: {
        backgroundColor: Colors.primary,
        marginBottom: 12,
    },
    actionButtonSuccess: {
        backgroundColor: Colors.success,
        marginBottom: 12,
    },
    actionButtonDanger: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: Colors.error + '40',
    },
    actionButtonText: {
        fontSize: 15,
        fontWeight: '600',
    },
    actionButtonTextPrimary: {
        fontSize: 15,
        fontWeight: '600',
        color: '#fff',
    },
});
