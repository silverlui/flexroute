import CustomerDetailsModal from '@/components/CustomerDetailsModal';
import CustomerFormModal from '@/components/CustomerFormModal';
import ScheduleJobModal from '@/components/ScheduleJobModal';
import Colors from '@/constants/Colors';
import { Customer } from '@/constants/MockData';
import { useJobs } from '@/context/JobsContext';
import { geocodeAddress } from '@/services/GeocodingService';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function CustomersScreen() {
    const router = useRouter();
    const { setNavigateToJobId, customers, updateCustomer, addCustomer } = useJobs();
    const [isFormModalVisible, setIsFormModalVisible] = useState(false);
    const [isDetailsModalVisible, setIsDetailsModalVisible] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [isScheduleModalVisible, setIsScheduleModalVisible] = useState(false);
    const [customerForSchedule, setCustomerForSchedule] = useState<Customer | null>(null);

    // Filter customers based on search query
    const filteredCustomers = customers.filter(customer => {
        const query = searchQuery.toLowerCase();
        return (
            customer.name.toLowerCase().includes(query) ||
            customer.address.toLowerCase().includes(query) ||
            customer.serviceType.toLowerCase().includes(query)
        );
    });

    const handleCustomerPress = (customer: Customer) => {
        setSelectedCustomer(customer);
        setIsDetailsModalVisible(true);
    };

    const handleJobSelect = (jobId: string) => {
        setNavigateToJobId(jobId);
        setIsDetailsModalVisible(false);
        router.push('/map');
    };

    const handleAddCustomer = async (customerData: Partial<Customer> & { email?: string; phone?: string }) => {
        if (editingCustomer) {
            // Check if address changed
            const addressChanged = customerData.address && customerData.address !== editingCustomer.address;

            let updates: Partial<Customer> = {
                name: customerData.name || editingCustomer.name,
                address: customerData.address || editingCustomer.address,
                serviceType: customerData.serviceType || editingCustomer.serviceType,
                notes: customerData.notes || editingCustomer.notes,
            };

            // Geocode new address if it changed
            if (addressChanged) {
                const coords = await geocodeAddress(customerData.address!);
                if (coords) {
                    updates.latitude = coords.latitude;
                    updates.longitude = coords.longitude;
                }
            }

            // Update existing customer using context
            updateCustomer(editingCustomer.id, updates);
            setIsFormModalVisible(false);
            setEditingCustomer(null);
            Alert.alert('Success', `${customerData.name} has been updated.`);
        } else {
            // Geocode the new customer's address
            const coords = await geocodeAddress(customerData.address || '');

            // Create new customer
            const newCustomer: Customer = {
                id: `c${Date.now()}`,
                name: customerData.name || '',
                address: customerData.address || '',
                latitude: coords?.latitude || 26.6100 + (Math.random() - 0.5) * 0.04,
                longitude: coords?.longitude || -81.9700 + (Math.random() - 0.5) * 0.04,
                serviceType: customerData.serviceType || 'Lawn',
                status: 'Pending',
                lastServiceDate: 'N/A',
                nextServiceDate: new Date().toISOString().split('T')[0],
                notes: customerData.notes || '',
                avatarUrl: `https://i.pravatar.cc/150?u=${Date.now()}`,
            };

            // Add customer using context
            addCustomer(newCustomer);
            setIsFormModalVisible(false);

            // Ask if user wants to schedule a job
            Alert.alert(
                'Customer Added',
                `${newCustomer.name} has been added. Would you like to schedule their first job?`,
                [
                    {
                        text: 'Later',
                        style: 'cancel'
                    },
                    {
                        text: 'Schedule Job',
                        onPress: () => {
                            setCustomerForSchedule(newCustomer);
                            setIsScheduleModalVisible(true);
                        }
                    }
                ]
            );
        }
    };

    const handleEditCustomer = (customer: Customer) => {
        setEditingCustomer(customer);
        setIsDetailsModalVisible(false);
        setIsFormModalVisible(true);
    };

    const handleCloseForm = () => {
        setIsFormModalVisible(false);
        setEditingCustomer(null);
    };

    const handleScheduleJob = (customer: Customer) => {
        setCustomerForSchedule(customer);
        setIsDetailsModalVisible(false);
        setIsScheduleModalVisible(true);
    };

    const handleJobScheduled = (jobData: {
        customerId: string;
        date: string;
        time: string;
        duration: string;
        notes: string;
    }) => {
        // In a real app, this would add the job to the database
        const customer = customers.find(c => c.id === jobData.customerId);
        const dateStr = new Date(jobData.date).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });

        Alert.alert(
            'Job Scheduled',
            `${customer?.serviceType} service for ${customer?.name} has been scheduled for ${dateStr} at ${jobData.time}`,
            [{ text: 'OK' }]
        );

        setIsScheduleModalVisible(false);
        setCustomerForSchedule(null);
    };

    const renderCustomerItem = ({ item }: { item: Customer }) => (
        <TouchableOpacity style={styles.card} onPress={() => handleCustomerPress(item)}>
            <View style={styles.cardHeader}>
                <View style={styles.avatarContainer}>
                    <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
                </View>
                <View style={styles.infoContainer}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.address}>{item.address}</Text>
                </View>
                <View style={[styles.statusBadge,
                item.status === 'Active' ? styles.statusActive :
                    item.status === 'Issue' ? styles.statusIssue : styles.statusPending
                ]}>
                    <Text style={[styles.statusText,
                    item.status === 'Active' ? styles.statusTextActive :
                        item.status === 'Issue' ? styles.statusTextIssue : styles.statusTextPending
                    ]}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.detailsContainer}>
                <View style={styles.detailItem}>
                    <Ionicons name="construct-outline" size={16} color={Colors.textSecondary} />
                    <Text style={styles.detailText}>{item.serviceType}</Text>
                </View>
                <View style={styles.detailItem}>
                    <Ionicons name="calendar-outline" size={16} color={Colors.textSecondary} />
                    <Text style={styles.detailText}>Last: {item.lastServiceDate}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Customers</Text>
                <TouchableOpacity style={styles.addButton} onPress={() => setIsFormModalVisible(true)}>
                    <Ionicons name="add" size={24} color="#FFFFFF" />
                </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color={Colors.textSecondary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search customers..."
                        placeholderTextColor={Colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={20} color={Colors.textSecondary} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Results count */}
            {searchQuery.length > 0 && (
                <Text style={styles.resultsCount}>
                    {filteredCustomers.length} result{filteredCustomers.length !== 1 ? 's' : ''}
                </Text>
            )}

            <FlatList
                data={filteredCustomers}
                renderItem={renderCustomerItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="search-outline" size={48} color={Colors.textSecondary} />
                        <Text style={styles.emptyStateTitle}>No customers found</Text>
                        <Text style={styles.emptyStateText}>Try a different search term</Text>
                    </View>
                }
            />
            <CustomerFormModal
                visible={isFormModalVisible}
                onClose={handleCloseForm}
                onSubmit={handleAddCustomer}
                editingCustomer={editingCustomer}
            />
            <CustomerDetailsModal
                visible={isDetailsModalVisible}
                customer={selectedCustomer}
                onClose={() => setIsDetailsModalVisible(false)}
                onJobSelect={handleJobSelect}
                onEdit={handleEditCustomer}
                onScheduleJob={handleScheduleJob}
            />
            <ScheduleJobModal
                visible={isScheduleModalVisible}
                customer={customerForSchedule}
                onClose={() => {
                    setIsScheduleModalVisible(false);
                    setCustomerForSchedule(null);
                }}
                onSchedule={handleJobScheduled}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: Colors.text,
        marginLeft: 8,
        paddingVertical: 0,
    },
    resultsCount: {
        paddingHorizontal: 16,
        paddingBottom: 8,
        fontSize: 13,
        color: Colors.textSecondary,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 48,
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
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colors.text,
    },
    addButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
    },
    card: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    infoContainer: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
    },
    address: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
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
    statusText: {
        fontSize: 12,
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
    detailsContainer: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 12,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    detailText: {
        marginLeft: 6,
        color: Colors.textSecondary,
        fontSize: 14,
    },
});
