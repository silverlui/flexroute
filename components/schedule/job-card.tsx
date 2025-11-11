import { StyleSheet, TouchableOpacity, View } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { JobCardProps } from "@/types/schedule";
import { STATUS_COLORS } from "@/constants/schedule";
import { formatTimeInterval } from "@/utils/date-utils";

export function JobCard({ job, hasConflict, onPress }: JobCardProps) {
  const statusColor = STATUS_COLORS[job.status];

  const handlePress = () => {
    if (onPress) {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.jobCard,
        {
          borderLeftColor: statusColor,
          borderLeftWidth: hasConflict ? 6 : 4,
        },
        hasConflict && styles.conflictBorder,
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.jobHeader}>
        <View style={styles.clientRow}>
          {hasConflict && (
            <IconSymbol
              size={14}
              name="exclamationmark.triangle.fill"
              color="#FF3B30"
              style={styles.conflictIcon}
            />
          )}
          <ThemedText 
            type="defaultSemiBold" 
            style={styles.jobClient}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {job.client}
          </ThemedText>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
          <ThemedText style={styles.statusText} numberOfLines={1}>
            {job.status}
          </ThemedText>
        </View>
      </View>
      <ThemedText 
        style={styles.jobService}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {job.service}
      </ThemedText>
      <View style={styles.jobDetails}>
        <IconSymbol size={14} name="clock" color="#666" style={styles.jobIcon} />
        <ThemedText 
          style={styles.jobTime}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {formatTimeInterval(job.time, job.duration)}
        </ThemedText>
      </View>
      <View style={styles.jobDetails}>
        <IconSymbol
          size={14}
          name="location.fill"
          color="#666"
          style={styles.jobIcon}
        />
        <ThemedText 
          style={styles.jobAddress}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {job.address}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  jobCard: {
    backgroundColor: "#fff",
    borderRadius: 0,
    padding: 10,
    paddingVertical: 8,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
    overflow: "hidden",
    height: "100%",
    width: "100%",
    minHeight: 50,
  },
  conflictBorder: {
    borderLeftColor: "#FF3B30",
    shadowColor: "#FF3B30",
    shadowOpacity: 0.15,
  },
  jobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 2,
    gap: 4,
  },
  clientRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 4,
  },
  conflictIcon: {
    flexShrink: 0,
  },
  jobClient: {
    fontSize: 13,
    flex: 1,
    lineHeight: 16,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    flexShrink: 0,
  },
  statusText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  jobService: {
    fontSize: 11,
    color: "#666",
    marginBottom: 2,
    lineHeight: 13,
  },
  jobDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 1,
  },
  jobIcon: {
    marginRight: 3,
    flexShrink: 0,
  },
  jobTime: {
    fontSize: 10,
    color: "#666",
    flex: 1,
    lineHeight: 12,
  },
  jobAddress: {
    fontSize: 10,
    color: "#666",
    flex: 1,
    lineHeight: 12,
  },
});

