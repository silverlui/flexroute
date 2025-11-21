import Colors from '@/constants/Colors';
import { Customer} from '@/constants/MockData';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface ScheduleJobModalProps {
    visible: boolean;
    customer: Customer | null;
    onClose: () => void;
    onSchedule: (jobData: {
        customerId: string;
        date: string;
        time: string;
        duration: string;
        notes: string;
    }) => void;
}

export default function ScheduleJobModal({ visible, customer, onClose, onSchedule }: ScheduleJobModalProps) {
    const [scheduleType, setScheduleType] = useState<'today' | 'tomorrow' | 'custom'>('today');
    const [customDate, setCustomDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('9:00 AM');
    const [duration, setDuration] = useState('1h');
    const [notes, setNotes] = useState('');

    const getDateString = () => {
        const today = new Date();
        if (scheduleType === 'today') {
            return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        } else if (scheduleType === 'tomorrow') {
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            return `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
        }
        // Parse custom date (MM/DD/YYYY)
        const parts = customDate.split('/');
        if (parts.length === 3) {
            return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
        return '';
    };

    const handleSchedule = () => {
        if (!customer) return;

        const date = getDateString();
        if (!date) {
            Alert.alert('Invalid Date', 'Please enter a valid date in MM/DD/YYYY format');
            return;
        }

        onSchedule({
            customerId: customer.id,
            date,
            time: selectedTime,
            duration,
            notes,
        });

        // Reset form
        setScheduleType('today');
        setCustomDate('');
        setSelectedTime('9:00 AM');
        setDuration('1h');
        setNotes('');
    };

    if (!customer) return null;

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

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
                    <Text style={styles.headerTitle}>Schedule Job</Text>
                    <View style={styles.closeButton} />
                </View>

                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    {/* Customer Info */}
                    <View style={styles.customerInfo}>
                        <View style={styles.customerAvatar}>
                            <Text style={styles.customerAvatarText}>{customer.name.charAt(0)}</Text>
                        </View>
                        <View style={styles.customerDetails}>
                            <Text style={styles.customerName}>{customer.name}</Text>
                            <Text style={styles.customerService}>{customer.serviceType} Service</Text>
                        </View>
                    </View>

                    {/* Date Selection */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Select Date</Text>
                        <View style={styles.dateOptions}>
                            <TouchableOpacity
                                style={[styles.dateOption, scheduleType === 'today' && styles.dateOptionActive]}
                                onPress={() => setScheduleType('today')}
                            >
                                <Ionicons
                                    name="today"
                                    size={20}
                                    color={scheduleType === 'today' ? Colors.primary : Colors.textSecondary}
                                />
                                <Text style={[styles.dateOptionText, scheduleType === 'today' && styles.dateOptionTextActive]}>
                                    Today
                                </Text>
                                <Text style={styles.dateOptionDate}>
                                    {today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.dateOption, scheduleType === 'tomorrow' && styles.dateOptionActive]}
                                onPress={() => setScheduleType('tomorrow')}
                            >
                                <Ionicons
                                    name="calendar"
                                    size={20}
                                    color={scheduleType === 'tomorrow' ? Colors.primary : Colors.textSecondary}
                                />
                                <Text style={[styles.dateOptionText, scheduleType === 'tomorrow' && styles.dateOptionTextActive]}>
                                    Tomorrow
                                </Text>
                                <Text style={styles.dateOptionDate}>
                                    {tomorrow.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.dateOption, scheduleType === 'custom' && styles.dateOptionActive]}
                                onPress={() => setScheduleType('custom')}
                            >
                                <Ionicons
                                    name="calendar-outline"
                                    size={20}
                                    color={scheduleType === 'custom' ? Colors.primary : Colors.textSecondary}
                                />
                                <Text style={[styles.dateOptionText, scheduleType === 'custom' && styles.dateOptionTextActive]}>
                                    Custom
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {scheduleType === 'custom' && (
                            <TextInput
                                style={styles.customDateInput}
                                value={customDate}
                                onChangeText={setCustomDate}
                                placeholder="MM/DD/YYYY"
                                placeholderTextColor={Colors.textSecondary}
                                keyboardType="number-pad"
                            />
                        )}
                    </View>

                    {/* Time Selection */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Preferred Time</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={styles.timeOptions}>
                                {['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'].map((time) => (
                                    <TouchableOpacity
                                        key={time}
                                        style={[styles.timeOption, selectedTime === time && styles.timeOptionActive]}
                                        onPress={() => setSelectedTime(time)}
                                    >
                                        <Text style={[styles.timeText, selectedTime === time && styles.timeTextActive]}>
                                            {time}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>
                    </View>

                    {/* Duration */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Estimated Duration</Text>
                        <View style={styles.durationOptions}>
                            {['30m', '45m', '1h', '1h 30m', '2h'].map((d) => (
                                <TouchableOpacity
                                    key={d}
                                    style={[styles.durationOption, duration === d && styles.durationOptionActive]}
                                    onPress={() => setDuration(d)}
                                >
                                    <Text style={[styles.durationText, duration === d && styles.durationTextActive]}>
                                        {d}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Notes */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Job Notes (optional)</Text>
                        <TextInput
                            style={styles.notesInput}
                            value={notes}
                            onChangeText={setNotes}
                            placeholder="Any special instructions..."
                            placeholderTextColor={Colors.textSecondary}
                            multiline
                            numberOfLines={3}
                        />
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.scheduleButton} onPress={handleSchedule}>
                        <Ionicons name="calendar-outline" size={20} color="#fff" />
                        <Text style={styles.scheduleButtonText}>Schedule Job</Text>
                    </TouchableOpacity>
                </View>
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
    customerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: Colors.surface,
        margin: 16,
        borderRadius: 16,
    },
    customerAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    customerAvatarText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    customerDetails: {
        flex: 1,
    },
    customerName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    customerService: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 2,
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
    dateOptions: {
        flexDirection: 'row',
        gap: 8,
    },
    dateOption: {
        flex: 1,
        alignItems: 'center',
        padding: 12,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    dateOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight,
    },
    dateOptionText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
        marginTop: 4,
    },
    dateOptionTextActive: {
        color: Colors.primary,
    },
    dateOptionDate: {
        fontSize: 11,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    customDateInput: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: Colors.text,
        borderWidth: 1,
        borderColor: Colors.border,
        marginTop: 12,
    },
    timeOptions: {
        flexDirection: 'row',
        paddingVertical: 4,
    },
    timeOption: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: Colors.surface,
        borderRadius: 8,
        marginRight: 8,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    timeOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight,
    },
    timeText: {
        fontSize: 14,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    timeTextActive: {
        color: Colors.primary,
    },
    durationOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    durationOption: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: Colors.surface,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    durationOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight,
    },
    durationText: {
        fontSize: 14,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    durationTextActive: {
        color: Colors.primary,
    },
    notesInput: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: Colors.text,
        borderWidth: 1,
        borderColor: Colors.border,
        minHeight: 80,
        textAlignVertical: 'top',
    },
    footer: {
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    scheduleButton: {
        flex: 2,
        flexDirection: 'row',
        padding: 16,
        borderRadius: 12,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    scheduleButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});
