import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Colors from '../constants/Colors';
import { WeatherForecast } from '../constants/MockData';

interface WeatherCardProps {
    forecast: WeatherForecast;
}

export default function WeatherCard({ forecast }: WeatherCardProps) {
    const getIconName = (condition: string) => {
        switch (condition) {
            case 'Sunny': return 'sunny';
            case 'Cloudy': return 'cloudy';
            case 'Rain': return 'rainy';
            case 'Storm': return 'thunderstorm';
            default: return 'partly-sunny';
        }
    };

    const getConditionColor = (condition: string) => {
        switch (condition) {
            case 'Sunny': return Colors.warning;
            case 'Storm': return Colors.error;
            case 'Rain': return Colors.info;
            default: return Colors.textSecondary;
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.date}>{forecast.date}</Text>
                <Ionicons name={getIconName(forecast.condition)} size={24} color={getConditionColor(forecast.condition)} />
            </View>
            <View style={styles.details}>
                <Text style={styles.temp}>{forecast.temp}°F</Text>
                <Text style={styles.condition}>{forecast.condition}</Text>
            </View>
            {forecast.precipitationChance > 0 && (
                <View style={styles.precipContainer}>
                    <Ionicons name="water" size={16} color={Colors.info} />
                    <Text style={styles.precipText}>{forecast.precipitationChance}% Precip</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 16,
        marginRight: 12,
        width: 140,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    date: {
        color: Colors.textSecondary,
        fontSize: 12,
        fontWeight: '600',
    },
    details: {
        marginBottom: 8,
    },
    temp: {
        color: Colors.text,
        fontSize: 24,
        fontWeight: 'bold',
    },
    condition: {
        color: Colors.textSecondary,
        fontSize: 14,
    },
    precipContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceHighlight,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    precipText: {
        color: Colors.info,
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
});
