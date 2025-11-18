import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Job } from "@/types/schedule";
import { useMemo } from "react";
import { Modal, StyleSheet, TouchableOpacity } from "react-native";
import { Calendar, DateData } from "react-native-calendars";

interface CalendarModalProps {
  visible: boolean;
  selectedDate: Date;
  jobs: Job[];
  onClose: () => void;
  onDateSelect: (date: Date) => void;
  onMonthChange: (date: Date) => void;
}

export function CalendarModal({
  visible,
  selectedDate,
  jobs,
  onClose,
  onDateSelect,
  onMonthChange,
}: CalendarModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Normalize selected date
  const normalizedDate = new Date(selectedDate);
  normalizedDate.setHours(0, 0, 0, 0);
  const selectedDateString = normalizedDate.toISOString().split("T")[0];

  // Create marked dates object with job indicators
  const markedDates = useMemo(() => {
    const marked: { [key: string]: any } = {};

    // Mark all dates that have jobs
    jobs.forEach((job) => {
      const dateString = job.date;
      if (!marked[dateString]) {
        marked[dateString] = {
          marked: true,
          dotColor: "#999",
        };
      }
    });

    // Add selected date styling
    if (marked[selectedDateString]) {
      marked[selectedDateString] = {
        ...marked[selectedDateString],
        selected: true,
        selectedColor: "#00A9FF",
      };
    } else {
      marked[selectedDateString] = {
        selected: true,
        selectedColor: "#00A9FF",
      };
    }

    return marked;
  }, [jobs, selectedDateString]);

  const handleDayPress = (day: DateData) => {
    const newDate = new Date(day.dateString);
    newDate.setHours(0, 0, 0, 0);
    onDateSelect(newDate);
    onClose();
  };

  const handleMonthChange = (month: DateData) => {
    const newDate = new Date(month.dateString);
    newDate.setHours(0, 0, 0, 0);
    onMonthChange(newDate);
  };

  const handleJumpToToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    onDateSelect(today);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1}>
          <ThemedView style={styles.calendarModal}>
            <Calendar
              current={selectedDateString}
              onDayPress={handleDayPress}
              onMonthChange={handleMonthChange}
              markedDates={markedDates}
              theme={{
                backgroundColor: isDark ? Colors.dark.cardBackground : Colors.light.cardBackground,
                calendarBackground: isDark ? Colors.dark.cardBackground : Colors.light.cardBackground,
                textSectionTitleColor: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
                selectedDayBackgroundColor: "#00A9FF",
                selectedDayTextColor: "#ffffff",
                todayTextColor: "#00A9FF",
                dayTextColor: isDark ? Colors.dark.text : Colors.light.text,
                textDisabledColor: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
                dotColor: "#999",
                selectedDotColor: "#ffffff",
                arrowColor: isDark ? Colors.dark.text : Colors.light.text,
                monthTextColor: isDark ? Colors.dark.text : Colors.light.text,
                textDayFontFamily: "System",
                textMonthFontFamily: "System",
                textDayHeaderFontFamily: "System",
                textDayFontWeight: "400",
                textMonthFontWeight: "600",
                textDayHeaderFontWeight: "600",
                textDayFontSize: 14,
                textMonthFontSize: 18,
                textDayHeaderFontSize: 12,
              }}
              style={styles.calendar}
            />

            {/* Today Button */}
            <TouchableOpacity
              style={styles.todayButtonModal}
              onPress={handleJumpToToday}
            >
              <ThemedText style={styles.todayButtonText}>
                Jump to Today
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  calendarModal: {
    width: "90%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 20,
    paddingBottom: 20,
    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.3)",
    elevation: 10,
  },
  calendar: {
    borderRadius: 12,
    marginBottom: 15,
  },
  todayButtonModal: {
    backgroundColor: "#00A9FF",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  todayButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});

