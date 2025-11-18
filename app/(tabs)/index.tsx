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
import { ViewSelectorModal } from "@/components/schedule/view-selector-modal";
import { WeekStrip } from "@/components/schedule/week-strip";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { SAMPLE_JOBS } from "@/data/sample-jobs";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ViewMode } from "@/types/schedule";
import { generateTimeSlots, getJobsForDate } from "@/utils/schedule-utils";

export default function ScheduleScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedDate, setSelectedDate] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  });
  const [showCalendar, setShowCalendar] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showViewSelector, setShowViewSelector] = useState(false);

  const jobsForSelectedDate = getJobsForDate(SAMPLE_JOBS, selectedDate);
  
  // Calculate dynamic time range based on jobs (1 hour before first job to 1 hour after last job)
  const { timeSlots, startHour } = (() => {
    if (jobsForSelectedDate.length === 0) {
      return { timeSlots: generateTimeSlots(), startHour: 0 };
    }

    // Find earliest and latest job times
    let earliestHour = 24;
    let latestHour = 0;

    jobsForSelectedDate.forEach((job) => {
      const [jobHour, jobMinute] = job.time.split(":").map(Number);
      const jobEndHour = jobHour + job.duration;
      
      earliestHour = Math.min(earliestHour, jobHour);
      latestHour = Math.max(latestHour, Math.ceil(jobEndHour));
    });

    // Add 1 hour buffer before and after
    const rangeStart = Math.max(0, earliestHour - 1);
    const rangeEnd = Math.min(23, latestHour + 1);

    // Generate time slots for the range
    const slots = [];
    for (let hour = rangeStart; hour <= rangeEnd; hour++) {
      const formatTimeAMPM = (hour24: number): string => {
        if (hour24 === 0) return "12 AM";
        if (hour24 === 12) return "12 PM";
        if (hour24 < 12) return `${hour24} AM`;
        return `${hour24 - 12} PM`;
      };
      
      slots.push({
        time: formatTimeAMPM(hour),
        hour24: hour,
      });
    }

    return { timeSlots: slots, startHour: rangeStart };
  })();

  const navigateDate = (direction: "prev" | "next") => {
    const newDate = new Date(selectedDate);
    newDate.setHours(0, 0, 0, 0);
    newDate.setDate(newDate.getDate() + (direction === "next" ? 1 : -1));
    setSelectedDate(newDate);
  };

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = new Date(selectedDate);
    newDate.setHours(0, 0, 0, 0);
    newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7));
    setSelectedDate(newDate);
  };

  const handleQuickAction = (actionId: number) => {
    // Handle different quick actions
    console.log("Quick action selected:", actionId);
  };

  const handleJobPress = (jobId: number) => {
    router.push(`/job/${jobId}`);
  };

  // Get week range text for header
  const weekRangeText = (() => {
    // Normalize selected date
    const normalized = new Date(selectedDate);
    normalized.setHours(0, 0, 0, 0);
    
    const startOfWeek = new Date(normalized);
    startOfWeek.setDate(normalized.getDate() - normalized.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    const startMonth = startOfWeek.toLocaleDateString("en-US", { month: "short" });
    const endMonth = endOfWeek.toLocaleDateString("en-US", { month: "short" });
    const startDay = startOfWeek.getDate();
    const endDay = endOfWeek.getDate();
    
    if (startMonth === endMonth) {
      return `${startMonth} ${startDay.toString().padStart(2, '0')} - ${endDay.toString().padStart(2, '0')}`;
    } else {
      return `${startMonth} ${startDay.toString().padStart(2, '0')} - ${endMonth} ${endDay.toString().padStart(2, '0')}`;
    }
  })();

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.weekSelector}
          onPress={() => setShowCalendar(true)}
        >
          <ThemedText style={styles.weekSelectorText}>
            {weekRangeText}
          </ThemedText>
          <IconSymbol
            size={16}
            name="chevron.down"
            color={Colors[colorScheme ?? "light"].text}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.viewSelectorButton}
          onPress={() => setShowViewSelector(true)}
        >
          <IconSymbol
            size={24}
            name="ellipsis"
            color={Colors[colorScheme ?? "light"].text}
          />
        </TouchableOpacity>
      </View>

      {/* Week Strip */}
      <WeekStrip
        selectedDate={selectedDate}
        jobs={SAMPLE_JOBS}
        onDateSelect={setSelectedDate}
        onWeekChange={navigateWeek}
      />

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

      {/* View Selector Modal */}
      <ViewSelectorModal
        visible={showViewSelector}
        currentView={viewMode}
        onClose={() => setShowViewSelector(false)}
        onViewSelect={setViewMode}
      />

      {/* Jobs List */}
      <ScrollView style={styles.scheduleContainer}>
        {/* Jobs Section Header */}
        <ThemedText
          style={[
            styles.sectionHeader,
            { color: Colors[colorScheme ?? "light"].secondaryText },
          ]}
        >
          Jobs for Selected Date ({jobsForSelectedDate.length})
        </ThemedText>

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
                <View style={[styles.jobsGridColumn, { height: timeSlots.length * 80 }]}>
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
                      const [jobHour, jobMinute] = job.time
                        .split(":")
                        .map(Number);

                      // Only show jobs within visible time range
                      if (jobHour < startHour || jobHour > startHour + timeSlots.length) return null;

                      const startSlotIndex = jobHour - startHour; // Offset from our start hour
                      const minuteOffset = jobMinute / 60;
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
                          const thisJobStart = jobHour + jobMinute / 60;
                          const thisJobEnd = thisJobStart + job.duration;

                          return thisJobStart < otherEnd && thisJobEnd > otherStart;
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
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  weekSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
  },
  weekSelectorText: {
    fontSize: 20,
    fontWeight: "600",
  },
  viewSelectorButton: {
    padding: 4,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: "400",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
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
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
});
