import Colors from '@/constants/Colors';
import { Customer, Job } from '@/constants/MockData';
import { useJobs } from '@/context/JobsContext';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import {
    Linking,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface CustomerDetailsModalProps {
    visible: boolean;
    customer: Customer | null;
    onClose: () => void;
    onJobSelect?: (jobId: string) => void;
    onEdit?: (customer: Customer) => void;
    onScheduleJob?: (customer: Customer) => void;
}

export default function CustomerDetailsModal({ visible, customer, onClose, onJobSelect, onEdit, onScheduleJob }: CustomerDetailsModalProps) {
    const { jobs } = useJobs();

    const customerJobs = useMemo(() => {
        if (!customer) return [];
        return jobs.filter(job => job.customerId === customer.id)
            .sort((a, b) => b.date.localeCompare(a.date));
    }, [customer, jobs]);

    const completedJobs = customerJobs.filter(j => j.status === 'Completed').length;
    const upcomingJobs = customerJobs.filter(j => j.status === 'Scheduled' || j.status === 'In Progress').length;

    if (!customer) return null;

    const handleCall = () => {
        // In real app, would use customer.phone
        Linking.openURL('tel:+12395550123');
    };

    const handleEmail = () => {
        // In real app, would use customer.email
        Linking.openURL('mailto:customer@example.com');
    };

    const handleDirections = () => {
        const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
        const latLng = `${customer.latitude},${customer.longitude}`;
        const label = encodeURIComponent(customer.address);
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`
        });
        if (url) Linking.openURL(url);
    };

    const getStatusColor = (status: Job['status']) => {
        switch (status) {
            case 'Completed': return Colors.success;
            case 'In Progress': return Colors.warning;
            case 'Scheduled': return Colors.primary;
            case 'Cancelled': return Colors.error;
            case 'Rescheduled': return Colors.info;
            default: return Colors.textSecondary;
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color={Colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Customer Details</Text>
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={() => onEdit?.(customer)}
                    >
                        <Ionicons name="create-outline" size={24} color={Colors.primary} />
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    {/* Profile Section */}
                    <View style={styles.profileSection}>
                        <View style={styles.avatarLarge}>
                            <Text style={styles.avatarTextLarge}>{customer.name.charAt(0)}</Text>
                        </View>
                        <Text style={styles.customerName}>{customer.name}</Text>
                        <View style={[
                            styles.statusBadgeLarge,
                            customer.status === 'Active' ? styles.statusActive :
                            customer.status === 'Issue' ? styles.statusIssue : styles.statusPending
                        ]}>
                            <Text style={[
                                styles.statusTextLarge,
                                customer.status === 'Active' ? styles.statusTextActive :
                                customer.status === 'Issue' ? styles.statusTextIssue : styles.statusTextPending
                            ]}>{customer.status}</Text>
                        </View>
                    </View>

                    {/* Quick Actions */}
                    <View style={styles.actionsRow}>
                        <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
                            <View style={[styles.actionIcon, { backgroundColor: Colors.success + '20' }]}>
                                <Ionicons name="call" size={20} color={Colors.success} />
                            </View>
                            <Text style={styles.actionLabel}>Call</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton} onPress={handleEmail}>
                            <View style={[styles.actionIcon, { backgroundColor: Colors.primary + '20' }]}>
                                <Ionicons name="mail" size={20} color={Colors.primary} />
                            </View>
                            <Text style={styles.actionLabel}>Email</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton} onPress={handleDirections}>
                            <View style={[styles.actionIcon, { backgroundColor: Colors.accent + '20' }]}>
                                <Ionicons name="navigate" size={20} color={Colors.accent} />
                            </View>
                            <Text style={styles.actionLabel}>Directions</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Stats */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{completedJobs}</Text>
                            <Text style={styles.statLabel}>Completed</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{upcomingJobs}</Text>
                            <Text style={styles.statLabel}>Upcoming</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{customerJobs.length}</Text>
                            <Text style={styles.statLabel}>Total Jobs</Text>
                        </View>
                    </View>

                    {/* Contact Info */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Contact Information</Text>
                        <View style={styles.infoCard}>
                            <View style={styles.infoRow}>
                                <Ionicons name="location-outline" size={20} color={Colors.textSecondary} />
                                <Text style={styles.infoText}>{customer.address}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Ionicons name="call-outline" size={20} color={Colors.textSecondary} />
                                <Text style={styles.infoText}>(239) 555-0123</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Ionicons name="mail-outline" size={20} color={Colors.textSecondary} />
                                <Text style={styles.infoText}>customer@example.com</Text>
                            </View>
                        </View>
                    </View>

                    {/* Service Info */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Service Details</Text>
                        <View style={styles.infoCard}>
                            <View style={styles.infoRow}>
                                <Ionicons
                                    name={customer.serviceType === 'Lawn' ? 'leaf' : customer.serviceType === 'Pool' ? 'water' : 'construct'}
                                    size={20}
                                    color={Colors.textSecondary}
                                />
                                <Text style={styles.infoText}>{customer.serviceType} Service</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Ionicons name="calendar-outline" size={20} color={Colors.textSecondary} />
                                <Text style={styles.infoText}>Last: {customer.lastServiceDate}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Ionicons name="time-outline" size={20} color={Colors.textSecondary} />
                                <Text style={styles.infoText}>Next: {customer.nextServiceDate}</Text>
                            </View>
                            {customer.notes && (
                                <View style={styles.infoRow}>
                                    <Ionicons name="document-text-outline" size={20} color={Colors.textSecondary} />
                                    <Text style={styles.infoText}>{customer.notes}</Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Job History */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Job History</Text>
                            <TouchableOpacity>
                                <Text style={styles.seeAllText}>See All</Text>
                            </TouchableOpacity>
                        </View>
                        {customerJobs.length === 0 ? (
                            <View style={styles.emptyState}>
                                <Ionicons name="briefcase-outline" size={40} color={Colors.textSecondary} />
                                <Text style={styles.emptyStateText}>No jobs yet</Text>
                            </View>
                        ) : (
                            customerJobs.slice(0, 5).map((job) => (
                                <TouchableOpacity
                                    key={job.id}
                                    style={styles.jobItem}
                                    onPress={() => onJobSelect?.(job.id)}
                                    activeOpacity={onJobSelect ? 0.7 : 1}
                                >
                                    <View style={styles.jobInfo}>
                                        <Text style={styles.jobDate}>{job.date}</Text>
                                        <Text style={styles.jobTime}>{job.time} • {job.predictedDuration}</Text>
                                    </View>
                                    <View style={styles.jobItemRight}>
                                        <View style={[styles.jobStatus, { backgroundColor: getStatusColor(job.status) + '20' }]}>
                                            <Text style={[styles.jobStatusText, { color: getStatusColor(job.status) }]}>
                                                {job.status}
                                            </Text>
                                        </View>
                                        {onJobSelect && (
                                            <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
                                        )}
                                    </View>
                                </TouchableOpacity>
                            ))
                        )}
                    </View>

                    {/* Add Job Button */}
                    <TouchableOpacity
                        style={styles.addJobButton}
                        onPress={() => onScheduleJob?.(customer)}
                    >
                        <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />
                        <Text style={styles.addJobText}>Schedule New Job</Text>
                    </TouchableOpacity>

                    <View style={styles.bottomPadding} />
                </ScrollView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    closeButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
    },
    scrollView: {
        flex: 1,
    },
    profileSection: {
        alignItems: 'center',
        paddingVertical: 24,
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
    avatarTextLarge: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
    },
    customerName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 8,
    },
    statusBadgeLarge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusActive: {
        backgroundColor: 'rgba(74, 222, 128, 0.1)',
    },
    statusIssue: {
        backgroundColor: 'rgba(248, 113, 113, 0.1)',
    },
    statusPending: {
        backgroundColor: 'rgba(250, 204, 21, 0.1)',
    },
    statusTextLarge: {
        fontSize: 14,
        fontWeight: '600',
    },
    statusTextActive: {
        color: Colors.success,
    },
    statusTextIssue: {
        color: Colors.error,
    },
    statusTextPending: {
        color: Colors.warning,
    },
    actionsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    actionButton: {
        alignItems: 'center',
        marginHorizontal: 16,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    actionLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        marginHorizontal: 16,
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },
    statLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    statDivider: {
        width: 1,
        backgroundColor: Colors.border,
        marginVertical: 4,
    },
    section: {
        paddingHorizontal: 16,
        marginBottom: 24,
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
        marginBottom: 12,
    },
    seeAllText: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: '500',
    },
    infoCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: Colors.text,
        marginLeft: 12,
    },
    emptyState: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
    },
    emptyStateText: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 8,
    },
    jobItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
    },
    jobInfo: {
        flex: 1,
    },
    jobItemRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    jobDate: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
    },
    jobTime: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    jobStatus: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    jobStatusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    addJobButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        marginHorizontal: 16,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.primary,
        borderStyle: 'dashed',
    },
    addJobText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.primary,
        marginLeft: 8,
    },
    bottomPadding: {
        height: 40,
    },
});
