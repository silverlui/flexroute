import MenuButton from '@/components/MenuButton';
import { Colors as ColorsConstants } from '@/constants/Colors';
import { ChevronRight, HelpCircle, MessageCircle, ShieldCheck, FileText } from 'lucide-react-native';
import React, { useMemo } from 'react';
import {
    Alert,
    Linking,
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

export default function HelpScreen() {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const styles = useMemo(() => createStyles(Colors), [Colors]);

    const handleHelpPress = () => {
        Alert.alert('Help Center', 'Access help documentation and FAQs');
    };

    const handleFeedbackPress = () => {
        Alert.alert('Send Feedback', 'We value your feedback!');
    };

    const handlePrivacyPress = () => {
        Linking.openURL('https://example.com/privacy');
    };

    const handleTermsPress = () => {
        Linking.openURL('https://example.com/terms');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <MenuButton />
                    <Text style={styles.title}>Help</Text>
                    <View style={{ width: 36 }} />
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
                    </View>
                </View>

                {/* Legal Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Legal</Text>
                    <View style={styles.menuCard}>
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

                {/* App Version */}
                <View style={styles.versionContainer}>
                    <Text style={styles.versionText}>Version 1.0.0</Text>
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
    versionContainer: {
        alignItems: 'center',
        paddingVertical: 24,
    },
    versionText: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    bottomPadding: {
        height: 32,
    },
});
