import MenuButton from '@/components/MenuButton';
import { Colors as ColorsConstants } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { ChevronRight, Building, Users, CreditCard, LogOut } from 'lucide-react-native';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useColorScheme,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface MenuItemProps {
    Icon: any;
    label: string;
    onPress: () => void;
    iconColor: string;
    showArrow?: boolean;
    styles: any;
    Colors: any;
}

function MenuItem({ Icon, label, onPress, iconColor, showArrow = true, styles, Colors }: MenuItemProps) {
    return (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={[styles.menuIconContainer, { backgroundColor: iconColor + '20' }]}>
                <Icon size={20} color={iconColor} />
            </View>
            <Text style={styles.menuLabel}>{label}</Text>
            {showArrow && <ChevronRight size={20} color={Colors.textSecondary} />}
        </TouchableOpacity>
    );
}

export default function AccountScreen() {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const styles = useMemo(() => createStyles(Colors), [Colors]);

    const { user, signOut } = useAuth();

    const handleProfilePress = () => {
        router.push('/profile/edit');
    };

    const handleBusinessPress = () => {
        Alert.alert('Business Settings', 'Configure your business details');
    };

    const handleTeamPress = () => {
        Alert.alert('Team Members', 'Manage your team');
    };

    const handleBillingPress = () => {
        Alert.alert('Billing', 'View billing and subscription details');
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
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <MenuButton />
                    <Text style={styles.title}>Account</Text>
                    <View style={{ width: 36 }} />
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
                            Icon={CreditCard}
                            label="Billing & Subscription"
                            onPress={handleBillingPress}
                            iconColor={Colors.success}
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
        alignItems: 'center',
        justifyContent: 'center',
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
