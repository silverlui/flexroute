import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Colors from '../constants/Colors';
import { Job, MOCK_CUSTOMERS } from '../constants/MockData';

interface JobCardProps {
    job: Job;
    onReschedule?: () => void;
}

export default function JobCard({ job, onReschedule }: JobCardProps) {
    const customer = MOCK_CUSTOMERS.find(c => c.id === job.customerId);

    if (!customer) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.customerInfo}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{customer.name.charAt(0)}</Text>
                    </View>
                    <View>
                        <Text style={styles.name}>{customer.name}</Text>
                        <Text style={styles.address}>{customer.address}</Text>
                    </View>
                </View>
                <View style={[styles.badge, { backgroundColor: Colors.surfaceHighlight }]}>
                    <Text style={styles.badgeText}>{customer.serviceType}</Text>
                </View>
            </View>

            <View style={styles.timeInfo}>
                <Ionicons name="time-outline" size={16} color={Colors.textSecondary} />
                <Text style={styles.timeText}>{job.time} • {job.predictedDuration}</Text>
            </View>

            {job.weatherImpact !== 'None' && (
                <View style={[styles.alertBox, job.weatherImpact === 'High' ? styles.alertHigh : styles.alertLow]}>
                    <Ionicons
                        name="warning"
                        size={20}
                        color={job.weatherImpact === 'High' ? Colors.error : Colors.warning}
                    />
                    <View style={styles.alertContent}>
                        <Text style={[styles.alertTitle, { color: job.weatherImpact === 'High' ? Colors.error : Colors.warning }]}>
                            Weather Alert
                        </Text>
                        <Text style={styles.alertMessage}>{job.weatherNote}</Text>
                    </View>
                    {onReschedule && (
                        <TouchableOpacity style={styles.actionButton} onPress={onReschedule}>
                            <Text style={styles.actionButtonText}>Reschedule</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    customerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    name: {
        color: Colors.text,
        fontSize: 16,
        fontWeight: 'bold',
    },
    address: {
        color: Colors.textSecondary,
        fontSize: 12,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        color: Colors.text,
        fontSize: 10,
        fontWeight: '600',
    },
    timeInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    timeText: {
        color: Colors.textSecondary,
        fontSize: 14,
        marginLeft: 6,
    },
    alertBox: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        marginTop: 8,
    },
    alertHigh: {
        backgroundColor: 'rgba(248, 113, 113, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(248, 113, 113, 0.2)',
    },
    alertLow: {
        backgroundColor: 'rgba(250, 204, 21, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(250, 204, 21, 0.2)',
    },
    alertContent: {
        flex: 1,
        marginLeft: 12,
    },
    alertTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    alertMessage: {
        color: Colors.text,
        fontSize: 12,
    },
    actionButton: {
        backgroundColor: Colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        marginLeft: 8,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    actionButtonText: {
        color: Colors.text,
        fontSize: 12,
        fontWeight: '600',
    },
});
