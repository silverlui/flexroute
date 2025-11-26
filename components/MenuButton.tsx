import { Colors as ColorsConstants } from '@/constants/Colors';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { Menu } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';

export default function MenuButton() {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'light';
    const Colors = ColorsConstants[theme];
    const navigation = useNavigation<DrawerNavigationProp<any>>();

    const styles = StyleSheet.create({
        menuButton: {
            padding: 8,
            alignItems: 'center',
            justifyContent: 'center',
        },
    });

    return (
        <TouchableOpacity
            style={styles.menuButton}
            onPress={() => navigation.openDrawer()}
        >
            <Menu size={20} color={Colors.text} />
        </TouchableOpacity>
    );
}
