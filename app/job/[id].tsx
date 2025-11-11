import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { ScrollView, StyleSheet, TouchableOpacity, View, Platform, Linking } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { SAMPLE_JOBS } from "@/data/sample-jobs";
import { STATUS_COLORS } from "@/constants/schedule";
import { formatTimeInterval } from "@/utils/date-utils";

export default function JobDetailsScreen() {
  const colorScheme = useColorScheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const job = SAMPLE_JOBS.find((j) => j.id === Number(id));

  if (!job) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <ThemedView style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <IconSymbol size={24} name="chevron.left" color={Colors[colorScheme ?? "light"].text} />
            </TouchableOpacity>
            <ThemedText type="title" style={styles.headerTitle}>
              Job Details
            </ThemedText>
            <View style={styles.moreButton} />
          </View>
          <ThemedText style={{ padding: 20 }}>Job not found</ThemedText>
        </ThemedView>
      </>
    );
  }

  const statusColor = STATUS_COLORS[job.status];

  const handleComplete = () => {
    // Handle marking job as complete
    alert("Mark as Complete");
  };

  const handleDirections = () => {
    // Open maps app with address
    const url = Platform.select({
      ios: `maps://app?daddr=${encodeURIComponent(job.address)}`,
      android: `geo:0,0?q=${encodeURIComponent(job.address)}`,
      default: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`,
    });
    Linking.openURL(url);
  };

  const handleCall = () => {
    // Handle calling client
    alert("Call Client");
  };

  const handleMessage = () => {
    // Handle messaging client
    alert("Message Client");
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: Colors[colorScheme ?? "light"].border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol size={24} name="chevron.left" color={Colors[colorScheme ?? "light"].text} />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          Job Details
        </ThemedText>
        <TouchableOpacity style={styles.moreButton}>
          <IconSymbol size={24} name="ellipsis.circle" color={Colors[colorScheme ?? "light"].text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Badge */}
        <View style={styles.statusSection}>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <ThemedText style={styles.statusText}>{job.status}</ThemedText>
          </View>
        </View>

        {/* Client Info Card */}
        <View style={[styles.card, { backgroundColor: Colors[colorScheme ?? "light"].cardBackground }]}>
          <View style={styles.cardHeader}>
            <IconSymbol size={24} name="person.circle.fill" color="#4A90E2" />
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Client
            </ThemedText>
          </View>
          <ThemedText type="defaultSemiBold" style={styles.clientName}>
            {job.client}
          </ThemedText>
          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.iconButton, { backgroundColor: Colors[colorScheme ?? "light"].tertiaryBackground }]} onPress={handleCall}>
              <IconSymbol size={20} name="phone.fill" color="#4A90E2" />
              <ThemedText style={styles.iconButtonText}>Call</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.iconButton, { backgroundColor: Colors[colorScheme ?? "light"].tertiaryBackground }]} onPress={handleMessage}>
              <IconSymbol size={20} name="message.fill" color="#4A90E2" />
              <ThemedText style={styles.iconButtonText}>Message</ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        {/* Service Card */}
        <View style={[styles.card, { backgroundColor: Colors[colorScheme ?? "light"].cardBackground }]}>
          <View style={styles.cardHeader}>
            <IconSymbol size={24} name="wrench.and.screwdriver.fill" color="#7ED321" />
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Service
            </ThemedText>
          </View>
          <ThemedText style={styles.serviceText}>{job.service}</ThemedText>
        </View>

        {/* Time Card */}
        <View style={[styles.card, { backgroundColor: Colors[colorScheme ?? "light"].cardBackground }]}>
          <View style={styles.cardHeader}>
            <IconSymbol size={24} name="clock.fill" color="#F5A623" />
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Scheduled Time
            </ThemedText>
          </View>
          <ThemedText style={styles.timeText}>
            {formatTimeInterval(job.time, job.duration)}
          </ThemedText>
          <ThemedText style={[styles.durationText, { color: Colors[colorScheme ?? "light"].secondaryText }]}>
            Duration: {job.duration} hour{job.duration !== 1 ? "s" : ""}
          </ThemedText>
          <ThemedText style={[styles.dateText, { color: Colors[colorScheme ?? "light"].secondaryText }]}>
            {job.date.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </ThemedText>
        </View>

        {/* Location Card */}
        <View style={[styles.card, { backgroundColor: Colors[colorScheme ?? "light"].cardBackground }]}>
          <View style={styles.cardHeader}>
            <IconSymbol size={24} name="location.fill" color="#D0021B" />
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Location
            </ThemedText>
          </View>
          <ThemedText style={styles.addressText}>{job.address}</ThemedText>
          <TouchableOpacity style={styles.directionsButton} onPress={handleDirections}>
            <IconSymbol size={20} name="map.fill" color="#fff" />
            <ThemedText style={styles.directionsButtonText}>Get Directions</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Notes Card */}
        <View style={[styles.card, { backgroundColor: Colors[colorScheme ?? "light"].cardBackground }]}>
          <View style={styles.cardHeader}>
            <IconSymbol size={24} name="note.text" color="#9B59B6" />
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Notes
            </ThemedText>
          </View>
          <ThemedText style={[styles.notesText, { color: Colors[colorScheme ?? "light"].secondaryText }]}>
            No notes added for this job.
          </ThemedText>
          <TouchableOpacity style={styles.addNoteButton}>
            <IconSymbol size={16} name="plus.circle" color="#4A90E2" />
            <ThemedText style={styles.addNoteText}>Add Note</ThemedText>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action Buttons */}
      {job.status === "scheduled" && (
        <View style={[styles.bottomActions, { borderTopColor: Colors[colorScheme ?? "light"].border }]}>
          <TouchableOpacity style={styles.completeButton} onPress={handleComplete}>
            <IconSymbol size={24} name="checkmark.circle.fill" color="#fff" />
            <ThemedText style={styles.completeButtonText}>Complete Job</ThemedText>
          </TouchableOpacity>
        </View>
      )}
      </ThemedView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: Platform.OS === "ios" ? 60 : 20,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    flex: 1,
    textAlign: "center",
  },
  moreButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statusSection: {
    alignItems: "flex-start",
    marginBottom: 20,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
  },
  clientName: {
    fontSize: 20,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  iconButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  iconButtonText: {
    fontSize: 14,
    color: "#4A90E2",
    fontWeight: "600",
  },
  serviceText: {
    fontSize: 16,
    lineHeight: 24,
  },
  timeText: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },
  durationText: {
    fontSize: 14,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
  },
  addressText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
  directionsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#4A90E2",
    paddingVertical: 12,
    borderRadius: 8,
  },
  directionsButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  notesText: {
    fontSize: 14,
    fontStyle: "italic",
    marginBottom: 12,
  },
  addNoteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  addNoteText: {
    fontSize: 14,
    color: "#4A90E2",
    fontWeight: "600",
  },
  bottomActions: {
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
    borderTopWidth: 1,
  },
  completeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#7ED321",
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: "#7ED321",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  completeButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});

