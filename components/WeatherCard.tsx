import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Colors from '../constants/Colors';
import { WeatherForecast } from '../constants/MockData';

interface WeatherCardProps {
    forecast: WeatherForecast;
}

export default function WeatherCard({ forecast }: WeatherCardProps) {
    const getConditionColor = (condition: string) => {
        switch (condition) {
            case 'Sunny': return Colors.warning;
            case 'Storm': return Colors.error;
            case 'Rain': return Colors.info;
            default: return Colors.textSecondary;
        }
    };

    const getWeatherIcon = (condition: string) => {
        const color = getConditionColor(condition);
        const size = 24;
        switch (condition) {
            case 'Sunny': return <Ionicons name="sunny" size={size} color={color} />;
            case 'Cloudy': return <Ionicons name="cloud" size={size} color={color} />;
            case 'Rain': return <Ionicons name="rainy" size={size} color={color} />;
            case 'Storm': return <Ionicons name="thunderstorm" size={size} color={color} />;
            default: return <Ionicons name="partly-sunny" size={size} color={color} />;
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.date}>{forecast.date}</Text>
                {getWeatherIcon(forecast.condition)}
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
