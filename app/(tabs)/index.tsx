import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

import { CalendarModal } from "@/components/schedule/calendar-modal";
import { EmptyState } from "@/components/schedule/empty-state";
import { JobCard } from "@/components/schedule/job-card";
import { ListJobCard } from "@/components/schedule/list-job-card";
import { QuickActionsModal } from "@/components/schedule/quick-actions-modal";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { SAMPLE_JOBS } from "@/data/sample-jobs";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ViewMode } from "@/types/schedule";
import { formatDate, formatFullDate } from "@/utils/date-utils";
import { generateTimeSlots, getJobsForDate } from "@/utils/schedule-utils";

export default function ScheduleScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);

  const jobsForSelectedDate = getJobsForDate(SAMPLE_JOBS, selectedDate);
  const timeSlots = generateTimeSlots();

  const navigateDate = (direction: "prev" | "next") => {
    const newDate = new Date(selectedDate);
    newDate.setDate(selectedDate.getDate() + (direction === "next" ? 1 : -1));
    setSelectedDate(newDate);
  };

  const handleQuickAction = (actionId: number) => {
    // Handle different quick actions
    console.log("Quick action selected:", actionId);
  };

  const handleJobPress = (jobId: number) => {
    router.push(`/job/${jobId}`);
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <ThemedView
        style={[
          styles.header,
          { borderBottomColor: Colors[colorScheme ?? "light"].border },
        ]}
      >
        <ThemedText type="title" style={styles.headerTitle}>
          Schedule
        </ThemedText>

        {/* Date Display with Navigation */}
        <TouchableOpacity
          style={[
            styles.dateDisplay,
            {
              backgroundColor:
                Colors[colorScheme ?? "light"].tertiaryBackground,
            },
          ]}
          onPress={() => setShowCalendar(true)}
        >
          <TouchableOpacity
            style={styles.inlineDateNav}
            onPress={(e) => {
              e.stopPropagation();
              navigateDate("prev");
            }}
          >
            <IconSymbol
              size={20}
              name="chevron.left"
              color={Colors[colorScheme ?? "light"].text}
            />
          </TouchableOpacity>

          <View style={styles.dateTextContainer}>
            <ThemedText type="defaultSemiBold" style={styles.dateLabelMain}>
              {formatDate(selectedDate)}
            </ThemedText>
            <ThemedText
              style={[
                styles.dateLabelSub,
                { color: Colors[colorScheme ?? "light"].secondaryText },
              ]}
            >
              {formatFullDate(selectedDate)}
            </ThemedText>
          </View>

          <TouchableOpacity
            style={styles.inlineDateNav}
            onPress={(e) => {
              e.stopPropagation();
              navigateDate("next");
            }}
          >
            <IconSymbol
              size={20}
              name="chevron.right"
              color={Colors[colorScheme ?? "light"].text}
            />
          </TouchableOpacity>
        </TouchableOpacity>

        {/* View Toggle */}
        <View
          style={[
            styles.viewToggle,
            {
              backgroundColor:
                Colors[colorScheme ?? "light"].quaternaryBackground,
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.toggleButton,
              viewMode === "list" && {
                backgroundColor: Colors[colorScheme ?? "light"].cardBackground,
              },
            ]}
            onPress={() => setViewMode("list")}
          >
            <ThemedText
              style={[
                styles.toggleText,
                { color: Colors[colorScheme ?? "light"].secondaryText },
                viewMode === "list" && styles.toggleTextActive,
              ]}
            >
              List
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              viewMode === "day" && {
                backgroundColor: Colors[colorScheme ?? "light"].cardBackground,
              },
            ]}
            onPress={() => setViewMode("day")}
          >
            <ThemedText
              style={[
                styles.toggleText,
                { color: Colors[colorScheme ?? "light"].secondaryText },
                viewMode === "day" && styles.toggleTextActive,
              ]}
            >
              Day
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Job Count */}
        <ThemedText
          style={[
            styles.jobCount,
            { color: Colors[colorScheme ?? "light"].secondaryText },
          ]}
        >
          {jobsForSelectedDate.length}{" "}
          {jobsForSelectedDate.length === 1 ? "job" : "jobs"} scheduled
        </ThemedText>
      </ThemedView>

      {/* Calendar Modal */}
      <CalendarModal
        visible={showCalendar}
        selectedDate={selectedDate}
        jobs={SAMPLE_JOBS}
        onClose={() => setShowCalendar(false)}
        onDateSelect={setSelectedDate}
        onMonthChange={setSelectedDate}
      />

      {/* Quick Actions Modal */}
      <QuickActionsModal
        visible={showQuickActions}
        onClose={() => setShowQuickActions(false)}
        onActionSelect={handleQuickAction}
      />

      {/* Schedule View */}
      <ScrollView style={styles.scheduleContainer}>
        {viewMode === "day" ? (
          <View style={styles.dayView}>
            {jobsForSelectedDate.length === 0 ? (
              <EmptyState
                icon="calendar"
                message="No jobs scheduled for this day"
                actionText="Schedule a Job"
                onAction={() => setShowQuickActions(true)}
              />
            ) : (
              <View style={styles.scheduleWrapper}>
                {/* Time labels column */}
                <View style={styles.timeLabelsColumn}>
                  {timeSlots.map((slot) => {
                    return (
                      <View key={slot.time} style={styles.timeLabelRow}>
                        <ThemedText
                          style={[
                            styles.timeLabel,
                            {
                              color:
                                Colors[colorScheme ?? "light"].secondaryText,
                            },
                          ]}
                        >
                          {slot.time}
                        </ThemedText>
                      </View>
                    );
                  })}
                </View>

                {/* Jobs grid column */}
                <View style={styles.jobsGridColumn}>
                  {timeSlots.map((slot) => {
                    return (
                      <View key={slot.time} style={styles.timeGridRow}>
                        <View
                          style={[
                            styles.gridLine,
                            {
                              backgroundColor:
                                Colors[colorScheme ?? "light"].border,
                            },
                          ]}
                        />
                      </View>
                    );
                  })}

                  {/* Render all jobs with absolute positioning */}
                  <View style={styles.jobsOverlay}>
                    {jobsForSelectedDate.map((job, index) => {
                      const [startHour, startMinute] = job.time
                        .split(":")
                        .map(Number);

                      // Only show jobs within visible time range (24 hours)
                      if (startHour < 0 || startHour > 23) return null;

                      const startSlotIndex = startHour; // Offset from midnight
                      const minuteOffset = startMinute / 60;
                      const topPosition = (startSlotIndex + minuteOffset) * 80;
                      // Calculate height to end exactly at time slot (duration * 80px per hour)
                      const calculatedHeight = job.duration * 80;
                      const cardHeight = Math.max(calculatedHeight, 70);

                      // Check if this job overlaps with any previous jobs (scheduling conflict)
                      const hasConflict = jobsForSelectedDate.some(
                        (otherJob) => {
                          if (otherJob.id === job.id || otherJob.id >= job.id)
                            return false;
                          const [otherHour, otherMinute] = otherJob.time
                            .split(":")
                            .map(Number);
                          const otherStart = otherHour + otherMinute / 60;
                          const otherEnd = otherStart + otherJob.duration;
                          const jobStart = startHour + startMinute / 60;
                          const jobEnd = jobStart + job.duration;

                          return jobStart < otherEnd && jobEnd > otherStart;
                        }
                      );

                      return (
                        <View
                          key={job.id}
                          style={[
                            styles.absoluteJobCard,
                            {
                              top: topPosition,
                              height: cardHeight,
                              zIndex: 100 - index,
                            },
                            hasConflict && styles.conflictCard,
                          ]}
                        >
                          <JobCard
                            job={job}
                            hasConflict={hasConflict}
                            onPress={() => handleJobPress(job.id)}
                          />
                        </View>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.listView}>
            {jobsForSelectedDate.length === 0 ? (
              <EmptyState
                icon="list.bullet"
                message="No jobs scheduled for this day"
                actionText="Schedule a Job"
                onAction={() => setShowQuickActions(true)}
              />
            ) : (
              jobsForSelectedDate
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((job, index, array) => (
                  <ListJobCard
                    key={job.id}
                    job={job}
                    onPress={() => handleJobPress(job.id)}
                    isLast={index === array.length - 1}
                  />
                ))
            )}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === "ios" ? 60 : 20,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 28,
    marginBottom: 15,
  },
  dateDisplay: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
  inlineDateNav: {
    padding: 8,
    borderRadius: 8,
  },
  dateTextContainer: {
    flex: 1,
    alignItems: "center",
  },
  dateLabelMain: {
    fontSize: 20,
  },
  dateLabelSub: {
    fontSize: 12,
    marginTop: 2,
  },
  viewToggle: {
    flexDirection: "row",
    borderRadius: 8,
    padding: 4,
    marginBottom: 10,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },
  toggleButtonActive: {},
  toggleText: {
    fontSize: 14,
  },
  toggleTextActive: {
    color: "#4A90E2",
    fontWeight: "600",
  },
  jobCount: {
    fontSize: 14,
    marginTop: 5,
  },
  scheduleContainer: {
    flex: 1,
  },
  dayView: {
    padding: 20,
  },
  scheduleWrapper: {
    flexDirection: "row",
    position: "relative",
  },
  timeLabelsColumn: {
    width: 65,
    paddingRight: 16,
  },
  timeLabelRow: {
    height: 80,
    justifyContent: "flex-start",
    paddingTop: 2,
  },
  timeLabel: {
    fontSize: 11,
    fontWeight: "500",
  },
  jobsGridColumn: {
    flex: 1,
    position: "relative",
    height: 1920, // 24 hours * 80px
  },
  timeGridRow: {
    height: 80,
    width: "100%",
  },
  gridLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
  jobsOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  absoluteJobCard: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 4,
  },
  conflictCard: {
    opacity: 0.95,
  },
  listView: {
    padding: 20,
  },
});
