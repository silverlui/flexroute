import { useState } from "react";
import {
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { SAMPLE_JOBS } from "@/data/sample-jobs";

interface ClientInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  totalJobs: number;
  upcomingJobs: number;
  completedJobs: number;
}

export default function ClientDetailScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // Get client data from jobs
  const clientJobs = SAMPLE_JOBS.filter((job) => job.client === name);
  const upcomingJobs = clientJobs.filter(
    (job) => job.status === "scheduled" || job.status === "in-progress"
  ).length;
  const completedJobs = clientJobs.filter(
    (job) => job.status === "completed"
  ).length;

  const [isEditing, setIsEditing] = useState(false);
  const [clientInfo, setClientInfo] = useState<ClientInfo>({
    name: name || "",
    email: "",
    phone: "",
    address: clientJobs[0]?.address || "",
    notes: "",
    totalJobs: clientJobs.length,
    upcomingJobs,
    completedJobs,
  });

  const handleSave = () => {
    Alert.alert("Success", "Client information saved!");
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const InputField = ({
    label,
    value,
    onChangeText,
    placeholder,
    multiline = false,
    icon,
  }: {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    multiline?: boolean;
    icon?: string;
  }) => (
    <ThemedView style={styles.inputContainer}>
      <ThemedView style={styles.inputHeader}>
        {icon && <IconSymbol name={icon as any} size={20} color={colors.icon} />}
        <ThemedText style={styles.inputLabel}>{label}</ThemedText>
      </ThemedView>
      {isEditing ? (
        <TextInput
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            { color: colors.text, backgroundColor: colors.background },
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.icon}
          multiline={multiline}
          numberOfLines={multiline ? 4 : 1}
        />
      ) : (
        <ThemedText style={styles.inputValue}>
          {value || placeholder}
        </ThemedText>
      )}
    </ThemedView>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <IconSymbol name="chevron.left" size={28} color={colors.tint} />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          Client Details
        </ThemedText>
        <TouchableOpacity
          onPress={() => (isEditing ? handleSave() : setIsEditing(true))}
          style={styles.actionButton}
        >
          <ThemedText style={[styles.actionText, { color: colors.tint }]}>
            {isEditing ? "Save" : "Edit"}
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
      >
        <ThemedView style={styles.avatarSection}>
          <ThemedView style={styles.avatarLarge}>
            <IconSymbol name="person.fill" size={48} color={colors.tint} />
          </ThemedView>
          <ThemedText style={styles.clientName}>{clientInfo.name}</ThemedText>
        </ThemedView>

        <ThemedView style={styles.statsSection}>
          <ThemedView style={styles.statCard}>
            <ThemedText style={styles.statValue}>
              {clientInfo.upcomingJobs}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Upcoming Jobs</ThemedText>
          </ThemedView>
          <ThemedView style={styles.statCard}>
            <ThemedText style={styles.statValue}>
              {clientInfo.completedJobs}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Completed</ThemedText>
          </ThemedView>
          <ThemedView style={styles.statCard}>
            <ThemedText style={styles.statValue}>
              {clientInfo.totalJobs}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Total Jobs</ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>
            Contact Information
          </ThemedText>

          <InputField
            label="Email"
            value={clientInfo.email}
            onChangeText={(text) =>
              setClientInfo({ ...clientInfo, email: text })
            }
            placeholder="client@example.com"
            icon="envelope.fill"
          />

          <InputField
            label="Phone"
            value={clientInfo.phone}
            onChangeText={(text) =>
              setClientInfo({ ...clientInfo, phone: text })
            }
            placeholder="(555) 123-4567"
            icon="phone.fill"
          />

          <InputField
            label="Address"
            value={clientInfo.address}
            onChangeText={(text) =>
              setClientInfo({ ...clientInfo, address: text })
            }
            placeholder="Enter address"
            icon="location.fill"
          />
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Notes</ThemedText>

          <InputField
            label="Internal Notes"
            value={clientInfo.notes}
            onChangeText={(text) =>
              setClientInfo({ ...clientInfo, notes: text })
            }
            placeholder="Add notes about this client..."
            multiline
            icon="note.text"
          />
        </ThemedView>

        {isEditing && (
          <TouchableOpacity
            onPress={handleCancel}
            style={[styles.cancelButton, { borderColor: colors.tint }]}
          >
            <ThemedText style={[styles.cancelText, { color: colors.tint }]}>
              Cancel
            </ThemedText>
          </TouchableOpacity>
        )}

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Recent Jobs</ThemedText>
          {clientJobs.slice(0, 5).map((job) => (
            <ThemedView key={job.id} style={styles.jobItem}>
              <ThemedView style={styles.jobInfo}>
                <ThemedText style={styles.jobService}>
                  {job.service}
                </ThemedText>
                <ThemedText style={styles.jobDate}>
                  {new Date(job.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </ThemedText>
              </ThemedView>
              <ThemedView
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      job.status === "completed"
                        ? "#34C759"
                        : job.status === "in-progress"
                        ? "#FF9500"
                        : job.status === "cancelled"
                        ? "#FF3B30"
                        : colors.tint,
                  },
                ]}
              >
                <ThemedText style={styles.statusText}>
                  {job.status}
                </ThemedText>
              </ThemedView>
            </ThemedView>
          ))}
        </ThemedView>
      </ScrollView>
    </View>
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    marginHorizontal: 16,
  },
  actionButton: {
    padding: 4,
  },
  actionText: {
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: "center",
    paddingVertical: 24,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(128, 128, 128, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  clientName: {
    fontSize: 24,
    fontWeight: "700",
  },
  statsSection: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "rgba(128, 128, 128, 0.05)",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    opacity: 0.8,
  },
  input: {
    fontSize: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(128, 128, 128, 0.3)",
  },
  inputMultiline: {
    height: 100,
    textAlignVertical: "top",
  },
  inputValue: {
    fontSize: 16,
    padding: 12,
    opacity: 0.8,
  },
  cancelButton: {
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "600",
  },
  jobItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: "rgba(128, 128, 128, 0.05)",
  },
  jobInfo: {
    flex: 1,
  },
  jobService: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
  },
  jobDate: {
    fontSize: 13,
    opacity: 0.6,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});

