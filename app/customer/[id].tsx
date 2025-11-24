import { Colors as ColorsConstants } from '@/constants/Colors';
import { Customer } from '@/constants/MockData';
import { useJobs } from '@/context/JobsContext';
import { ArrowLeft, MapPin, Phone, Mail, Calendar, Settings, FileText, Save, Edit2, X } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type TabType = 'details' | 'notes' | 'schedules';

export default function CustomerDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const styles = useMemo(() => createStyles(Colors), [Colors]);

    const { customers, updateCustomer, getJobsByCustomerId } = useJobs();
    const customer = customers.find(c => c.id === id);
    const customerJobs = getJobsByCustomerId(id || '');

    const [activeTab, setActiveTab] = useState<TabType>('details');
    const [isEditing, setIsEditing] = useState(false);

    // Editable fields
    const [editedName, setEditedName] = useState(customer?.name || '');
    const [editedAddress, setEditedAddress] = useState(customer?.address || '');
    const [editedServiceType, setEditedServiceType] = useState(customer?.serviceType || '');
    const [editedNotes, setEditedNotes] = useState(customer?.notes || '');

    if (!customer) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Customer not found</Text>
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const handleSave = () => {
        if (!id) return;

        updateCustomer(id, {
            name: editedName,
            address: editedAddress,
            serviceType: editedServiceType as any,
            notes: editedNotes,
        });

        Alert.alert('Success', 'Customer updated successfully');
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedName(customer.name);
        setEditedAddress(customer.address);
        setEditedServiceType(customer.serviceType);
        setEditedNotes(customer.notes || '');
        setIsEditing(false);
    };

    const renderDetailsTab = () => (
        <View style={styles.tabContent}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Basic Information</Text>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Name</Text>
                    {isEditing ? (
                        <TextInput
                            style={styles.input}
                            value={editedName}
                            onChangeText={setEditedName}
                            placeholder="Customer name"
                            placeholderTextColor={Colors.textSecondary}
                        />
                    ) : (
                        <Text style={styles.fieldValue}>{customer.name}</Text>
                    )}
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Address</Text>
                    {isEditing ? (
                        <TextInput
                            style={styles.input}
                            value={editedAddress}
                            onChangeText={setEditedAddress}
                            placeholder="Address"
                            placeholderTextColor={Colors.textSecondary}
                            multiline
                        />
                    ) : (
                        <View style={styles.fieldValueRow}>
                            <MapPin size={16} color={Colors.textSecondary} />
                            <Text style={styles.fieldValue}>{customer.address}</Text>
                        </View>
                    )}
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Service Type</Text>
                    {isEditing ? (
                        <View style={styles.serviceTypeOptions}>
                            {['Pool', 'Lawn', 'HVAC'].map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={[
                                        styles.serviceOption,
                                        editedServiceType === type && styles.serviceOptionActive
                                    ]}
                                    onPress={() => setEditedServiceType(type)}
                                >
                                    <Text style={[
                                        styles.serviceOptionText,
                                        editedServiceType === type && styles.serviceOptionTextActive
                                    ]}>
                                        {type}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    ) : (
                        <View style={styles.fieldValueRow}>
                            <Settings size={16} color={Colors.primary} />
                            <Text style={styles.fieldValue}>{customer.serviceType}</Text>
                        </View>
                    )}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Service History</Text>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Last Service</Text>
                    <View style={styles.fieldValueRow}>
                        <Calendar size={16} color={Colors.textSecondary} />
                        <Text style={styles.fieldValue}>{customer.lastServiceDate}</Text>
                    </View>
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Next Scheduled</Text>
                    <View style={styles.fieldValueRow}>
                        <Calendar size={16} color={Colors.primary} />
                        <Text style={styles.fieldValue}>{customer.nextServiceDate}</Text>
                    </View>
                </View>
            </View>
        </View>
    );

    const renderNotesTab = () => (
        <View style={styles.tabContent}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Customer Notes</Text>

                {isEditing ? (
                    <TextInput
                        style={styles.notesInput}
                        value={editedNotes}
                        onChangeText={setEditedNotes}
                        placeholder="Add notes about this customer..."
                        placeholderTextColor={Colors.textSecondary}
                        multiline
                        numberOfLines={10}
                        textAlignVertical="top"
                    />
                ) : (
                    <View style={styles.notesContainer}>
                        {customer.notes ? (
                            <Text style={styles.notesText}>{customer.notes}</Text>
                        ) : (
                            <Text style={styles.emptyNotesText}>No notes added yet</Text>
                        )}
                    </View>
                )}
            </View>
        </View>
    );

    const renderSchedulesTab = () => (
        <View style={styles.tabContent}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Scheduled Jobs</Text>

                {customerJobs.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Calendar size={32} color={Colors.textSecondary} />
                        <Text style={styles.emptyStateText}>No scheduled jobs</Text>
                    </View>
                ) : (
                    customerJobs.map((job) => (
                        <TouchableOpacity
                            key={job.id}
                            style={styles.jobCard}
                            onPress={() => router.push(`/job/${job.id}`)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.jobHeader}>
                                <View style={styles.jobDate}>
                                    <Calendar size={14} color={Colors.primary} />
                                    <Text style={styles.jobDateText}>{job.date}</Text>
                                </View>
                                <View style={[
                                    styles.jobStatusBadge,
                                    job.status === 'Completed' && styles.jobStatusCompleted,
                                    job.status === 'In Progress' && styles.jobStatusInProgress,
                                ]}>
                                    <Text style={styles.jobStatusText}>{job.status}</Text>
                                </View>
                            </View>
                            <Text style={styles.jobTime}>{job.time}</Text>
                            <Text style={styles.jobDuration}>Duration: {job.predictedDuration}</Text>
                        </TouchableOpacity>
                    ))
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
                        <ArrowLeft size={24} color={Colors.text} />
                    </TouchableOpacity>

                    <Text style={styles.headerTitle}>Customer Details</Text>

                    {isEditing ? (
                        <View style={styles.headerActions}>
                            <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
                                <X size={24} color={Colors.error} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleSave} style={styles.headerButton}>
                                <Save size={24} color={Colors.success} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.headerButton}>
                            <Edit2 size={24} color={Colors.primary} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Customer Info Card */}
                <View style={styles.customerCard}>
                    <View style={styles.avatarLarge}>
                        <Text style={styles.avatarLargeText}>{customer.name.charAt(0)}</Text>
                    </View>
                    <Text style={styles.customerName}>{customer.name}</Text>
                    <View style={styles.serviceTagLarge}>
                        <Settings size={14} color={Colors.primary} />
                        <Text style={styles.serviceTagLargeText}>{customer.serviceType}</Text>
                    </View>
                </View>

                {/* Tabs */}
                <View style={styles.tabs}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'details' && styles.tabActive]}
                        onPress={() => setActiveTab('details')}
                    >
                        <MapPin size={18} color={activeTab === 'details' ? Colors.primary : Colors.textSecondary} />
                        <Text style={[styles.tabText, activeTab === 'details' && styles.tabTextActive]}>
                            Details
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'notes' && styles.tabActive]}
                        onPress={() => setActiveTab('notes')}
                    >
                        <FileText size={18} color={activeTab === 'notes' ? Colors.primary : Colors.textSecondary} />
                        <Text style={[styles.tabText, activeTab === 'notes' && styles.tabTextActive]}>
                            Notes
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'schedules' && styles.tabActive]}
                        onPress={() => setActiveTab('schedules')}
                    >
                        <Calendar size={18} color={activeTab === 'schedules' ? Colors.primary : Colors.textSecondary} />
                        <Text style={[styles.tabText, activeTab === 'schedules' && styles.tabTextActive]}>
                            Schedules
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Tab Content */}
                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    {activeTab === 'details' && renderDetailsTab()}
                    {activeTab === 'notes' && renderNotesTab()}
                    {activeTab === 'schedules' && renderSchedulesTab()}
                </ScrollView>
            </KeyboardAvoidingView>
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
    },
    headerActions: {
        flexDirection: 'row',
        gap: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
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
    serviceTagLarge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary + '15',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 6,
    },
    serviceTagLargeText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.primary,
    },
    tabs: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        gap: 6,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabActive: {
        borderBottomColor: Colors.primary,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.textSecondary,
    },
    tabTextActive: {
        color: Colors.primary,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
    },
    tabContent: {
        padding: 16,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 16,
    },
    field: {
        marginBottom: 16,
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '500',
        color: Colors.textSecondary,
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    fieldValue: {
        fontSize: 16,
        color: Colors.text,
        marginLeft: 6,
    },
    fieldValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    input: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        color: Colors.text,
    },
    serviceTypeOptions: {
        flexDirection: 'row',
        gap: 8,
    },
    serviceOption: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
        alignItems: 'center',
    },
    serviceOptionActive: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary,
    },
    serviceOptionText: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.textSecondary,
    },
    serviceOptionTextActive: {
        color: Colors.primary,
        fontWeight: '600',
    },
    notesInput: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 10,
        padding: 12,
        fontSize: 15,
        color: Colors.text,
        minHeight: 200,
    },
    notesContainer: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 10,
        padding: 12,
        minHeight: 100,
    },
    notesText: {
        fontSize: 15,
        color: Colors.text,
        lineHeight: 22,
    },
    emptyNotesText: {
        fontSize: 15,
        color: Colors.textSecondary,
        fontStyle: 'italic',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyStateText: {
        fontSize: 15,
        color: Colors.textSecondary,
        marginTop: 12,
    },
    jobCard: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
    },
    jobHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    jobDate: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    jobDateText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
    },
    jobStatusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        backgroundColor: Colors.primary + '15',
    },
    jobStatusCompleted: {
        backgroundColor: Colors.success + '15',
    },
    jobStatusInProgress: {
        backgroundColor: Colors.warning + '15',
    },
    jobStatusText: {
        fontSize: 11,
        fontWeight: '600',
        color: Colors.primary,
    },
    jobTime: {
        fontSize: 15,
        color: Colors.text,
        marginBottom: 4,
    },
    jobDuration: {
        fontSize: 13,
        color: Colors.textSecondary,
    },
});
