import CustomerFormModal from '@/components/CustomerFormModal';
import ScheduleJobModal from '@/components/ScheduleJobModal';
import { Colors as ColorsConstants } from '@/constants/Colors';
import { Customer } from '@/constants/MockData';
import { useJobs } from '@/context/JobsContext';
import { geocodeAddress } from '@/services/GeocodingService';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Search, Settings, XCircle } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CustomersScreen() {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const styles = useMemo(() => createStyles(Colors), [Colors]);

    const router = useRouter();
    const params = useLocalSearchParams<{ add?: string }>();
    const { customers, updateCustomer, addCustomer, addJob } = useJobs();
    const [isFormModalVisible, setIsFormModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [isScheduleModalVisible, setIsScheduleModalVisible] = useState(false);
    const [customerForSchedule, setCustomerForSchedule] = useState<Customer | null>(null);

    // Handle opening add customer modal from tab bar
    useEffect(() => {
        if (params.add === 'true') {
            setIsFormModalVisible(true);
            // Clear the param after opening
            router.setParams({ add: undefined });
        }
    }, [params.add]);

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
        router.push(`/customer/${customer.id}`);
    };

    const handleAddCustomer = async (customerData: Partial<Customer> & { email?: string; phone?: string }) => {
        console.log('CustomersScreen: handleAddCustomer called with:', customerData);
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

            Alert.alert('Debug Coords', `Lat: ${coords?.latitude}, Lon: ${coords?.longitude}`);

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
            const createdCustomer = await addCustomer(newCustomer);
            setIsFormModalVisible(false);

            if (createdCustomer) {
                // Ask if user wants to schedule a job
                Alert.alert(
                    'Customer Added',
                    `${createdCustomer.name} has been added. Would you like to schedule their first job?`,
                    [
                        {
                            text: 'Later',
                            style: 'cancel'
                        },
                        {
                            text: 'Schedule Job',
                            onPress: () => {
                                setCustomerForSchedule(createdCustomer);
                                setIsScheduleModalVisible(true);
                            }
                        }
                    ]
                );
            }
        }
    };

    const handleCloseForm = () => {
        setIsFormModalVisible(false);
        setEditingCustomer(null);
    };

    const handleJobScheduled = async (jobData: {
        customerId: string;
        date: string;
        time: string;
        duration: string;
        notes: string;
    }) => {
        const customer = customers.find(c => c.id === jobData.customerId);

        const newJob: any = {
            id: `temp-${Date.now()}`,
            customerId: jobData.customerId,
            date: jobData.date,
            time: jobData.time,
            status: 'Scheduled',
            weatherImpact: 'None',
            weatherNote: undefined,
            predictedDuration: jobData.duration,
        };

        await addJob(newJob);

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
            <View style={styles.cardContent}>
                <View style={styles.avatarContainer}>
                    <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
                </View>
                <View style={styles.infoContainer}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
                    <View style={styles.metaRow}>
                        <View style={styles.serviceTag}>
                            <Settings size={12} color={Colors.primary} />
                            <Text style={styles.serviceTagText}>{item.serviceType}</Text>
                        </View>
                        {item.nextServiceDate && (
                            <Text style={styles.nextService}>Next: {item.nextServiceDate}</Text>
                        )}
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <View style={styles.header}>
                <Text style={styles.title}>Customers</Text>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Search size={20} color={Colors.textSecondary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search customers..."
                        placeholderTextColor={Colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <XCircle size={20} color={Colors.textSecondary} />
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
                        <Search size={48} color={Colors.textSecondary} />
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

const createStyles = (Colors: typeof ColorsConstants.light) => StyleSheet.create({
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
    listContent: {
        padding: 16,
        paddingBottom: 120,
    },
    card: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'bold',
    },
    infoContainer: {
        flex: 1,
    },
    name: {
        fontSize: 17,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 4,
    },
    address: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginBottom: 6,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    serviceTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary + '15',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        gap: 4,
    },
    serviceTagText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.primary,
    },
    nextService: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
});
