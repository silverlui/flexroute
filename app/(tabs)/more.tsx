import { Colors as ColorsConstants } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { ChevronRight, Building, Users, Settings, CreditCard, BarChart3, Download, Bell, MapPin, CloudLightning, HelpCircle, MessageCircle, ShieldCheck, FileText, LogOut } from 'lucide-react-native';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    Linking,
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

    const handleHelpPress = () => {
        Linking.openURL('https://help.flexroute.app');
    };

    const handleFeedbackPress = () => {
        Linking.openURL('mailto:feedback@flexroute.app?subject=FlexRoute Feedback');
    };

    const handlePrivacyPress = () => {
        Linking.openURL('https://flexroute.app/privacy');
    };

    const handleTermsPress = () => {
        Linking.openURL('https://flexroute.app/terms');
    };

    const handleLogoutPress = () => {
        Alert.alert(
            'Log Out',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Log Out',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut();
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to log out');
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.title}>More</Text>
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

                {/* Business Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Business</Text>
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
                            Icon={Settings}
                            label="Services"
                            onPress={handleServicesPress}
                            iconColor={Colors.accent}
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

                {/* Data Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Data & Analytics</Text>
                    <View style={styles.menuCard}>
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

                {/* Preferences Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Preferences</Text>
                    <View style={styles.menuCard}>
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
                    </View>
                </View>

                {/* Support Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Support</Text>
                    <View style={styles.menuCard}>
                        <MenuItem
                            Icon={HelpCircle}
                            label="Help Center"
                            onPress={handleHelpPress}
                            iconColor={Colors.info}
                            styles={styles}
                            Colors={Colors}
                        />
                        <MenuItem
                            Icon={MessageCircle}
                            label="Send Feedback"
                            onPress={handleFeedbackPress}
                            iconColor={Colors.success}
                            styles={styles}
                            Colors={Colors}
                        />
                        <MenuItem
                            Icon={ShieldCheck}
                            label="Privacy Policy"
                            onPress={handlePrivacyPress}
                            iconColor={Colors.textSecondary}
                            styles={styles}
                            Colors={Colors}
                        />
                        <MenuItem
                            Icon={FileText}
                            label="Terms of Service"
                            onPress={handleTermsPress}
                            iconColor={Colors.textSecondary}
                            styles={styles}
                            Colors={Colors}
                        />
                    </View>
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogoutPress}>
                    <LogOut size={20} color={Colors.error} />
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>

                {/* App Version */}
                <View style={styles.versionContainer}>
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
    header: {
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
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    profileAvatarText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
    },
    profileEmail: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 2,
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
        color: Colors.text,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        marginHorizontal: 16,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.error + '40',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.error,
        marginLeft: 8,
    },
    versionContainer: {
        alignItems: 'center',
        marginTop: 24,
    },
    versionText: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    versionSubtext: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 4,
        opacity: 0.6,
    },
    bottomPadding: {
        height: 40,
    },
});
