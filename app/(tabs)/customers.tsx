import CustomerDetailsModal from '@/components/CustomerDetailsModal';
import CustomerFormModal from '@/components/CustomerFormModal';
import Colors from '@/constants/Colors';
import { Customer, MOCK_CUSTOMERS } from '@/constants/MockData';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CustomersScreen() {
    const [isFormModalVisible, setIsFormModalVisible] = useState(false);
    const [isDetailsModalVisible, setIsDetailsModalVisible] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);

    const handleCustomerPress = (customer: Customer) => {
        setSelectedCustomer(customer);
        setIsDetailsModalVisible(true);
    };

    const handleAddCustomer = (customerData: Partial<Customer> & { email?: string; phone?: string }) => {
        const newCustomer: Customer = {
            id: `c${Date.now()}`,
            name: customerData.name || '',
            address: customerData.address || '',
            latitude: 26.6100 + (Math.random() - 0.5) * 0.04,
            longitude: -81.9700 + (Math.random() - 0.5) * 0.04,
            serviceType: customerData.serviceType || 'Lawn',
            status: 'Pending',
            lastServiceDate: 'N/A',
            nextServiceDate: new Date().toISOString().split('T')[0],
            notes: customerData.notes || '',
            avatarUrl: `https://i.pravatar.cc/150?u=${Date.now()}`,
        };

        setCustomers(prev => [newCustomer, ...prev]);
        setIsFormModalVisible(false);
        Alert.alert('Success', `${newCustomer.name} has been added as a new customer.`);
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
            <FlatList
                data={customers}
                renderItem={renderCustomerItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
            />
            <CustomerFormModal
                visible={isFormModalVisible}
                onClose={() => setIsFormModalVisible(false)}
                onSubmit={handleAddCustomer}
            />
            <CustomerDetailsModal
                visible={isDetailsModalVisible}
                customer={selectedCustomer}
                onClose={() => setIsDetailsModalVisible(false)}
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
        paddingBottom: 16,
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
        backgroundColor: Colors.surfaceHighlight,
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
