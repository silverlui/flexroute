import { ExpandableMenu } from '@/components/ExpandableMenu';
import { NewCustomerModal } from '@/components/NewCustomerModal';
import { NewJobModal } from '@/components/NewJobModal';
import { Colors } from '@/constants/Colors';
import { useJobs } from '@/context/JobsContext';
import { geocodeAddress } from '@/services/GeocodingService';
import { Tabs } from 'expo-router';
import { Home, Map, Settings, Users } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const { addCustomer, addJob, customers } = useJobs();

  const handleAddCustomer = () => {
    setShowCustomerModal(true);
  };

  const handleAddJob = () => {
    setShowJobModal(true);
  };

  const handleSaveCustomer = async (customerData: any) => {
    // Geocode address
    const fullAddress = `${customerData.address}, ${customerData.city}, ${customerData.state} ${customerData.zipCode}`;
    const coords = await geocodeAddress(fullAddress);

    // Generate unique ID
    const newCustomer = {
      id: `c${Date.now()}`,
      name: customerData.name,
      address: fullAddress,
      latitude: coords?.latitude || 26.6100 + (Math.random() - 0.5) * 0.04,
      longitude: coords?.longitude || -81.9700 + (Math.random() - 0.5) * 0.04,
      serviceType: 'Pool' as const,
      status: 'Active' as const,
      lastServiceDate: '',
      nextServiceDate: '',
      notes: customerData.notes,
      avatarUrl: '',
    };
    addCustomer(newCustomer);
    setShowCustomerModal(false);
  };

  const handleSaveJob = (jobData: any) => {
    // Generate unique ID
    const newJob = {
      id: `j${Date.now()}`,
      customerId: jobData.customerId,
      date: jobData.date,
      time: jobData.time,
      status: 'Scheduled' as const,
      weatherImpact: 'None' as const,
      predictedDuration: `${jobData.duration}m`,
    };
    addJob(newJob);
    setShowJobModal(false);
  };

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors[theme].text,
          tabBarInactiveTintColor: Colors[theme].inactive,
          tabBarStyle: {
            backgroundColor: Colors[theme].surface,
            borderTopWidth: 1,
            borderTopColor: Colors[theme].border,
            height: 86,
            paddingBottom: 25,
            paddingTop: 10,
            position: 'absolute',
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarShowLabel: false,
          tabBarIconStyle: {
            marginTop: 0,
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ color, focused }) => (
              <View style={styles.tabIcon}>
                <Home size={24} color={color} strokeWidth={focused ? 2 : 1.5} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="customers"
          options={{
            tabBarLabel: 'Customers',
            tabBarIcon: ({ color, focused }) => (
              <View style={styles.tabIcon}>
                <Users size={24} color={color} strokeWidth={focused ? 2 : 1.5} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="add"
          options={{
            tabBarIcon: () => null,
            tabBarButton: () => <View style={styles.addButtonContainer} />,
          }}
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
            },
          }}
        />
        <Tabs.Screen
          name="map"
          options={{
            tabBarLabel: 'Map',
            tabBarIcon: ({ color, focused }) => (
              <View style={styles.tabIcon}>
                <Map size={24} color={color} strokeWidth={focused ? 2 : 1.5} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="more"
          options={{
            tabBarLabel: 'More',
            tabBarIcon: ({ color, focused }) => (
              <View style={styles.tabIcon}>
                <Settings size={24} color={color} strokeWidth={focused ? 2 : 1.5} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="account"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="help"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            href: null,
          }}
        />
      </Tabs>

      {/* Expandable Menu */}
      <ExpandableMenu
        isExpanded={isMenuExpanded}
        onToggle={() => setIsMenuExpanded(!isMenuExpanded)}
        onAddCustomer={handleAddCustomer}
        onAddJob={handleAddJob}
      />

      {/* New Customer Modal */}
      <NewCustomerModal
        visible={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        onSave={handleSaveCustomer}
        theme={theme}
      />

      {/* New Job Modal */}
      <NewJobModal
        visible={showJobModal}
        onClose={() => setShowJobModal(false)}
        onSave={handleSaveJob}
        customers={customers.map(c => ({ id: c.id, name: c.name, address: c.address }))}
        theme={theme}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
