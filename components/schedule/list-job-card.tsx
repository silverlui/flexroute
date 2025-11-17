import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { STATUS_COLORS } from "@/constants/schedule";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Job } from "@/types/schedule";
import { formatTimeInterval } from "@/utils/date-utils";
import { StyleSheet, TouchableOpacity, View } from "react-native";

interface ListJobCardProps {
  job: Job;
  onPress?: () => void;
  isLast?: boolean;
}

export function ListJobCard({
  job,
  onPress,
  isLast = false,
}: ListJobCardProps) {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const statusColor = STATUS_COLORS[job.status];

  return (
    <View style={styles.timelineContainer}>
      {/* Timeline connector */}
      <View style={styles.timelineConnector}>
        {/* Connecting Line - runs full height */}
        {!isLast && (
          <View
            style={[styles.timelineLine, { backgroundColor: statusColor }]}
          />
        )}
        {/* Circle/Dot - positioned on top */}
        <View style={[styles.timelineDot, { borderColor: statusColor }]}>
          <View
            style={[styles.timelineDotInner, { backgroundColor: statusColor }]}
          />
        </View>
      </View>

      {/* Job Card */}
      <TouchableOpacity
        style={[styles.listJobCard, { backgroundColor: colors.cardBackground }]}
        onPress={onPress}
      >
        <View style={styles.listJobContent}>
          <View style={styles.listJobHeader}>
            <ThemedText type="defaultSemiBold" style={styles.jobClient}>
              {job.client}
            </ThemedText>
          </View>
          <ThemedText
            style={[styles.jobService, { color: colors.secondaryText }]}
          >
            {job.service}
          </ThemedText>
          <View style={styles.jobDetails}>
            <IconSymbol
              size={14}
              name="clock"
              color={colors.secondaryText}
              style={styles.jobIcon}
            />
            <ThemedText
              style={[styles.jobTime, { color: colors.secondaryText }]}
            >
              {formatTimeInterval(job.time, job.duration)}
            </ThemedText>
          </View>
          <View style={styles.jobDetails}>
            <IconSymbol
              size={14}
              name="location.fill"
              color={colors.secondaryText}
              style={styles.jobIcon}
            />
            <ThemedText
              style={[styles.jobAddress, { color: colors.secondaryText }]}
            >
              {job.address}
            </ThemedText>
          </View>
          <View
            style={[styles.listStatusBadge, { backgroundColor: statusColor }]}
          >
            <ThemedText style={styles.statusText}>{job.status}</ThemedText>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  timelineContainer: {
    flexDirection: "row",
    marginBottom: 8,
  },
  timelineConnector: {
    width: 32,
    alignItems: "center",
    marginRight: 10,
    position: "relative",
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2.5,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
    position: "absolute",
    top: 16,
    left: 8,
  },
  timelineDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  timelineLine: {
    width: 2.5,
    position: "absolute",
    top: 24,
    bottom: -24,
    left: 15,
  },
  listJobCard: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  listJobContent: {
    flex: 1,
    padding: 12,
  },
  listJobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  jobClient: {
    fontSize: 16,
    flex: 1,
  },
  jobService: {
    fontSize: 14,
    marginBottom: 6,
  },
  jobDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  jobIcon: {
    marginRight: 6,
  },
  jobTime: {
    fontSize: 12,
  },
  jobAddress: {
    fontSize: 12,
    flex: 1,
  },
  listStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  statusText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600",
    textTransform: "capitalize",
  },
});
