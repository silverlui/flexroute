import { Colors as ColorsConstants } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { useJobs } from '@/context/JobsContext';
import { ChevronRight, Building, Users, Settings, CreditCard, BarChart3, Download, Bell, MapPin, CloudLightning, LogOut, Database, Trash2 } from 'lucide-react-native';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface MenuItemProps {
    Icon: React.ComponentType<{ size: number; color: string }>;
    label: string;
    onPress: () => void;
    showArrow?: boolean;
    rightElement?: React.ReactNode;
    iconColor?: string;
}

function MenuItem({ Icon, label, onPress, showArrow = true, rightElement, iconColor, styles, Colors }: MenuItemProps & { styles: any, Colors: any }) {
    return (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={[styles.menuIconContainer, iconColor && { backgroundColor: iconColor + '20' }]}>
                <Icon size={20} color={iconColor || Colors.primary} />
            </View>
            <Text style={styles.menuLabel}>{label}</Text>
            {rightElement || (showArrow && (
                <ChevronRight size={20} color={Colors.textSecondary} />
            ))}
        </TouchableOpacity>
    );
}

export default function MoreScreen() {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const styles = useMemo(() => createStyles(Colors), [Colors]);

    const { user, signOut } = useAuth();
    const { importMockData, clearAllData } = useJobs();
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [locationEnabled, setLocationEnabled] = useState(true);
    const [weatherAlertsEnabled, setWeatherAlertsEnabled] = useState(true);

    const handleProfilePress = () => {
        router.push('/profile/edit');
    };

    const handleBusinessPress = () => {
        Alert.alert('Business Settings', 'Configure your business details');
    };

    const handleTeamPress = () => {
        Alert.alert('Team', 'Manage your team members');
    };

    const handleServicesPress = () => {
        Alert.alert('Services', 'Manage your service offerings');
    };

    const handleBillingPress = () => {
        Alert.alert('Billing', 'View billing and subscription details');
    };

    const handleReportsPress = () => {
        Alert.alert('Reports', 'View business reports and analytics');
    };

    const handleExportPress = () => {
        Alert.alert('Export Data', 'Export your customer and job data');
    };

    const handleImportMockData = () => {
        Alert.alert(
            'Import Mock Data',
            'This will load sample customers and jobs. This is useful for testing the app.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Import',
                    onPress: () => {
                        importMockData();
                        Alert.alert('Success', 'Mock data has been imported successfully!');
                    }
                }
            ]
        );
    };

    const handleClearAllData = () => {
        Alert.alert(
            'Clear All Data',
            'This will permanently delete all customers and jobs. This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: () => {
                        clearAllData();
                        Alert.alert('Success', 'All data has been cleared.');
                    }
                }
            ]
        );
    };

    const handleLogoutPress = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut();
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to sign out');
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>Settings</Text>
                </View>

                {/* Profile Card */}
                <TouchableOpacity style={styles.profileCard} onPress={handleProfilePress}>
                    <View style={styles.profileAvatar}>
                        <Text style={styles.profileAvatarText}>
                            {user?.user_metadata?.first_name?.[0] || user?.email?.[0]?.toUpperCase() || '?'}
                            {user?.user_metadata?.last_name?.[0] || ''}
                        </Text>
                    </View>
                    <View style={styles.profileInfo}>
                        <Text style={styles.profileName}>
                            {user?.user_metadata?.first_name && user?.user_metadata?.last_name
                                ? `${user.user_metadata.first_name} ${user.user_metadata.last_name}`
                                : user?.email || 'User'}
                        </Text>
                        <Text style={styles.profileEmail}>{user?.email || ''}</Text>
                    </View>
                    <ChevronRight size={20} color={Colors.textSecondary} />
                </TouchableOpacity>

                {/* Account Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Account</Text>
                    <View style={styles.menuCard}>
                        <MenuItem
                            Icon={Building}
                            label="Business Settings"
                            onPress={handleBusinessPress}
                            iconColor={Colors.primary}
                            styles={styles}
                            Colors={Colors}
                        />
                        <MenuItem
                            Icon={Users}
                            label="Team Members"
                            onPress={handleTeamPress}
                            iconColor={Colors.secondary}
                            styles={styles}
                            Colors={Colors}
                        />
                        <MenuItem
                            Icon={CreditCard}
                            label="Billing & Subscription"
                            onPress={handleBillingPress}
                            iconColor={Colors.success}
                            styles={styles}
                            Colors={Colors}
                        />
                    </View>
                </View>

                {/* App Settings Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>App Settings</Text>
                    <View style={styles.menuCard}>
                        <MenuItem
                            Icon={Settings}
                            label="Services"
                            onPress={handleServicesPress}
                            iconColor={Colors.accent}
                            styles={styles}
                            Colors={Colors}
                        />
                        <MenuItem
                            Icon={Bell}
                            label="Push Notifications"
                            onPress={() => setNotificationsEnabled(!notificationsEnabled)}
                            showArrow={false}
                            iconColor={Colors.error}
                            styles={styles}
                            Colors={Colors}
                            rightElement={
                                <Switch
                                    value={notificationsEnabled}
                                    onValueChange={setNotificationsEnabled}
                                    trackColor={{ false: Colors.surfaceHighlight, true: Colors.primary + '60' }}
                                    thumbColor={notificationsEnabled ? Colors.primary : Colors.textSecondary}
                                />
                            }
                        />
                        <MenuItem
                            Icon={MapPin}
                            label="Location Services"
                            onPress={() => setLocationEnabled(!locationEnabled)}
                            showArrow={false}
                            iconColor={Colors.accent}
                            styles={styles}
                            Colors={Colors}
                            rightElement={
                                <Switch
                                    value={locationEnabled}
                                    onValueChange={setLocationEnabled}
                                    trackColor={{ false: Colors.surfaceHighlight, true: Colors.primary + '60' }}
                                    thumbColor={locationEnabled ? Colors.primary : Colors.textSecondary}
                                />
                            }
                        />
                        <MenuItem
                            Icon={CloudLightning}
                            label="Weather Alerts"
                            onPress={() => setWeatherAlertsEnabled(!weatherAlertsEnabled)}
                            showArrow={false}
                            iconColor={Colors.warning}
                            styles={styles}
                            Colors={Colors}
                            rightElement={
                                <Switch
                                    value={weatherAlertsEnabled}
                                    onValueChange={setWeatherAlertsEnabled}
                                    trackColor={{ false: Colors.surfaceHighlight, true: Colors.primary + '60' }}
                                    thumbColor={weatherAlertsEnabled ? Colors.primary : Colors.textSecondary}
                                />
                            }
                        />
                        <MenuItem
                            Icon={BarChart3}
                            label="Reports"
                            onPress={handleReportsPress}
                            iconColor={Colors.info}
                            styles={styles}
                            Colors={Colors}
                        />
                        <MenuItem
                            Icon={Download}
                            label="Export Data"
                            onPress={handleExportPress}
                            iconColor={Colors.warning}
                            styles={styles}
                            Colors={Colors}
                        />
                    </View>
                </View>

                {/* Developer Tools Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Developer Tools</Text>
                    <View style={styles.menuCard}>
                        <MenuItem
                            Icon={Database}
                            label="Import Mock Data"
                            onPress={handleImportMockData}
                            iconColor={Colors.info}
                            styles={styles}
                            Colors={Colors}
                        />
                        <MenuItem
                            Icon={Trash2}
                            label="Clear All Data"
                            onPress={handleClearAllData}
                            iconColor={Colors.error}
                            styles={styles}
                            Colors={Colors}
                        />
                    </View>
                </View>

                {/* Sign Out */}
                <View style={styles.section}>
                    <View style={styles.menuCard}>
                        <MenuItem
                            Icon={LogOut}
                            label="Sign Out"
                            onPress={handleLogoutPress}
                            iconColor={Colors.error}
                            showArrow={false}
                            styles={styles}
                            Colors={Colors}
                        />
                    </View>
                </View>

                <View style={styles.bottomPadding} />
            </ScrollView>
        </SafeAreaView>
    );
}

const createStyles = (Colors: typeof ColorsConstants.light) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        paddingBottom: 120,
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
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        marginHorizontal: 16,
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    profileAvatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    profileAvatarText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
        marginLeft: 16,
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    menuCard: {
        backgroundColor: Colors.surface,
        marginHorizontal: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    menuIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: Colors.surfaceHighlight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    menuLabel: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
        color: Colors.text,
    },
    bottomPadding: {
        height: 32,
    },
});
