import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Job } from "@/types/schedule";
import { useMemo } from "react";
import { StyleSheet, TouchableOpacity, View, ScrollView } from "react-native";

interface WeekStripProps {
  selectedDate: Date;
  jobs: Job[];
  onDateSelect: (date: Date) => void;
  onWeekChange: (direction: "prev" | "next") => void;
}

export function WeekStrip({
  selectedDate,
  jobs,
  onDateSelect,
  onWeekChange,
}: WeekStripProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // Get the week containing the selected date
  const weekDays = useMemo(() => {
    const result = [];
    
    // Normalize today to midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayString = today.toISOString().split("T")[0];
    
    // Normalize selected date to midnight
    const normalizedSelected = new Date(selectedDate);
    normalizedSelected.setHours(0, 0, 0, 0);
    const selectedString = normalizedSelected.toISOString().split("T")[0];
    
    // Find the start of the week (Sunday)
    const startOfWeek = new Date(normalizedSelected);
    startOfWeek.setDate(normalizedSelected.getDate() - normalizedSelected.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      date.setHours(0, 0, 0, 0);
      
      const dateString = date.toISOString().split("T")[0];
      const hasJobs = jobs.some((job) => {
        const jobDateString = typeof job.date === 'string' ? job.date : job.date.toISOString().split("T")[0];
        return jobDateString === dateString;
      });

      const isToday = dateString === todayString;
      const isSelected = dateString === selectedString;

      result.push({
        date,
        day: date.getDate(),
        dayName: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()],
        hasJobs,
        isToday,
        isSelected,
      });
    }
    return result;
  }, [selectedDate, jobs]);

  return (
    <View style={styles.container}>
      {/* Days of Week */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.daysContainer}
      >
        {weekDays.map((dayInfo, index) => (
          <TouchableOpacity
            key={index}
            style={styles.dayItem}
            onPress={() => onDateSelect(dayInfo.date)}
          >
            <ThemedText
              style={[
                styles.dayName,
                { color: colors.secondaryText },
                dayInfo.isSelected && styles.dayNameActive,
              ]}
            >
              {dayInfo.dayName}
            </ThemedText>
            <View
              style={[
                styles.dayNumberContainer,
                dayInfo.isSelected && styles.dayNumberSelected,
                dayInfo.isToday && !dayInfo.isSelected && [
                  styles.dayNumberToday,
                  { borderColor: "#00A9FF" }
                ],
              ]}
            >
              <ThemedText
                style={[
                  styles.dayNumber,
                  dayInfo.isSelected && styles.dayNumberSelectedText,
                  dayInfo.isToday && !dayInfo.isSelected && styles.dayNumberTodayText,
                ]}
              >
                {dayInfo.day}
              </ThemedText>
            </View>
            {dayInfo.hasJobs && !dayInfo.isSelected && (
              <View style={styles.jobIndicator} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  daysContainer: {
    paddingHorizontal: 20,
    gap: 0,
    justifyContent: "space-between",
    flexGrow: 1,
  },
  dayItem: {
    alignItems: "center",
    flex: 1,
    minWidth: 45,
  },
  dayName: {
    fontSize: 13,
    marginBottom: 8,
  },
  dayNameActive: {
    color: "#00A9FF",
    fontWeight: "500",
  },
  dayNumberContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNumberSelected: {
    backgroundColor: "#00A9FF",
  },
  dayNumberToday: {
    borderWidth: 2,
    borderColor: "#00A9FF",
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: "400",
  },
  dayNumberSelectedText: {
    color: "#fff",
    fontWeight: "600",
  },
  dayNumberTodayText: {
    color: "#00A9FF",
    fontWeight: "600",
  },
  jobIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#999",
    marginTop: 4,
  },
});

