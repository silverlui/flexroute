import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Job } from "@/types/schedule";
import {
  formatMonthYear,
  isSameDay,
  isToday,
} from "@/utils/date-utils";
import {
  getCalendarDays,
  hasJobsOnDate,
} from "@/utils/schedule-utils";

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
  const calendarDays = getCalendarDays(selectedDate);

  const handlePrevMonth = () => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(selectedDate.getMonth() - 1);
    onMonthChange(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(selectedDate.getMonth() + 1);
    onMonthChange(newDate);
  };

  const handleJumpToToday = () => {
    onDateSelect(new Date());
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
            <View style={styles.calendarHeader}>
              <TouchableOpacity onPress={handlePrevMonth}>
                <IconSymbol
                  size={24}
                  name="chevron.left"
                  color={Colors[colorScheme ?? "light"].text}
                />
              </TouchableOpacity>
              <ThemedText type="defaultSemiBold" style={styles.calendarTitle}>
                {formatMonthYear(selectedDate)}
              </ThemedText>
              <TouchableOpacity onPress={handleNextMonth}>
                <IconSymbol
                  size={24}
                  name="chevron.right"
                  color={Colors[colorScheme ?? "light"].text}
                />
              </TouchableOpacity>
            </View>

            {/* Day Labels */}
            <View style={styles.dayLabelsRow}>
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <ThemedText key={day} style={[styles.dayLabel, { color: Colors[colorScheme ?? "light"].secondaryText }]}>
                  {day}
                </ThemedText>
              ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.calendarGrid}>
              {calendarDays.map((day, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.calendarDay,
                    day && isToday(day) && [styles.calendarDayToday, { backgroundColor: Colors[colorScheme ?? "light"].tertiaryBackground }],
                    day &&
                      isSameDay(day, selectedDate) &&
                      styles.calendarDaySelected,
                  ]}
                  disabled={!day}
                  onPress={() => {
                    if (day) {
                      onDateSelect(day);
                      onClose();
                    }
                  }}
                >
                  {day && (
                    <>
                      <ThemedText
                        style={[
                          styles.calendarDayText,
                          isToday(day) && styles.calendarDayTextToday,
                          isSameDay(day, selectedDate) &&
                            styles.calendarDayTextSelected,
                        ]}
                      >
                        {day.getDate()}
                      </ThemedText>
                      {hasJobsOnDate(jobs, day) && (
                        <View style={styles.jobIndicator} />
                      )}
                    </>
                  )}
                </TouchableOpacity>
              ))}
            </View>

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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  calendarTitle: {
    fontSize: 18,
  },
  dayLabelsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  dayLabel: {
    width: "14.28%",
    textAlign: "center",
    fontSize: 12,
    fontWeight: "600",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 15,
  },
  calendarDay: {
    width: "14.28%",
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    padding: 5,
  },
  calendarDayToday: {
    borderRadius: 8,
  },
  calendarDaySelected: {
    backgroundColor: "#4A90E2",
    borderRadius: 8,
  },
  calendarDayText: {
    fontSize: 14,
  },
  calendarDayTextToday: {
    color: "#4A90E2",
    fontWeight: "600",
  },
  calendarDayTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  jobIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#F5A623",
    marginTop: 2,
  },
  todayButtonModal: {
    backgroundColor: "#4A90E2",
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

