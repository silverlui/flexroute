import { Colors as ColorsConstants } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { DrawerContentComponentProps, DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import React from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

export default function CustomDrawerContent(props: DrawerContentComponentProps) {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const { user } = useAuth();

    const getInitials = () => {
        const firstName = user?.user_metadata?.first_name;
        const lastName = user?.user_metadata?.last_name;
        const email = user?.email;

        if (firstName && lastName) {
            return `${firstName[0]}${lastName[0]}`.toUpperCase();
        } else if (firstName) {
            return firstName[0].toUpperCase();
        } else if (email) {
            return email[0].toUpperCase();
        }
        return '?';
    };

    const getUserName = () => {
        const firstName = user?.user_metadata?.first_name;
        const lastName = user?.user_metadata?.last_name;
        const email = user?.email;

        if (firstName && lastName) {
            return `${firstName} ${lastName[0].toUpperCase()}.`;
        } else if (firstName) {
            return firstName;
        } else if (email) {
            return email.split('@')[0];
        }
        return 'User';
    };

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: Colors.surface,
        },
        profileSection: {
            paddingHorizontal: 24,
            paddingTop: 20,
            paddingBottom: 12,
            backgroundColor: Colors.surface,
        },
        profileAvatar: {
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: Colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
        },
        profileAvatarText: {
            fontSize: 20,
            fontWeight: 'bold',
            color: '#FFFFFF',
        },
        profileName: {
            fontSize: 20,
            fontWeight: 'bold',
            color: Colors.text,
            marginBottom: 0,
        },
        menuSection: {
            flex: 1,
            paddingTop: 8,
        },
    });

    return (
        <View style={styles.container}>
            <DrawerContentScrollView {...props} showsVerticalScrollIndicator={false}>
                {/* Profile Section */}
                <View style={styles.profileSection}>
                    <View style={styles.profileAvatar}>
                        <Text style={styles.profileAvatarText}>{getInitials()}</Text>
                    </View>
                    <Text style={styles.profileName}>{getUserName()}</Text>
                </View>

                {/* Menu Items */}
                <View style={styles.menuSection}>
                    <DrawerItemList {...props} />
                </View>
            </DrawerContentScrollView>
        </View>
    );
}
