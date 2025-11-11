import { StyleSheet, TouchableOpacity, View } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Job } from "@/types/schedule";
import { STATUS_COLORS } from "@/constants/schedule";
import { formatTimeInterval } from "@/utils/date-utils";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors } from "@/constants/theme";

interface ListJobCardProps {
  job: Job;
  onPress?: () => void;
}

export function ListJobCard({ job, onPress }: ListJobCardProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const statusColor = STATUS_COLORS[job.status];

  return (
    <TouchableOpacity 
      style={[
        styles.listJobCard,
        { backgroundColor: colors.cardBackground }
      ]} 
      onPress={onPress}
    >
      <View
        style={[styles.jobColorIndicator, { backgroundColor: statusColor }]}
      />
      <View style={styles.listJobContent}>
        <View style={styles.listJobHeader}>
          <ThemedText type="defaultSemiBold" style={styles.jobClient}>
            {job.client}
          </ThemedText>
        </View>
        <ThemedText style={[styles.jobService, { color: colors.secondaryText }]}>
          {job.service}
        </ThemedText>
        <View style={styles.jobDetails}>
          <IconSymbol
            size={14}
            name="clock"
            color={colors.secondaryText}
            style={styles.jobIcon}
          />
          <ThemedText style={[styles.jobTime, { color: colors.secondaryText }]}>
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
          <ThemedText style={[styles.jobAddress, { color: colors.secondaryText }]}>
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
  );
}

const styles = StyleSheet.create({
  listJobCard: {
    flexDirection: "row",
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  jobColorIndicator: {
    width: 6,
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

