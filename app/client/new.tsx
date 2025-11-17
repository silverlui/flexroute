import { CalendarModal } from "@/components/schedule/calendar-modal";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { SAMPLE_JOBS } from "@/data/sample-jobs";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface NewClientInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
}

interface NewJob {
  service: string;
  jobType: "one-time" | "recurring";
  date: Date;
  endDate?: Date;
  time: string;
  duration: number;
  recurrence?: "daily" | "weekly" | "biweekly" | "monthly";
  address: string;
  jobNotes: string;
}

export default function NewClientScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [clientInfo, setClientInfo] = useState<NewClientInfo>({
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: "",
  });

  const [job, setJob] = useState<NewJob>({
    service: "",
    jobType: "one-time",
    date: new Date(),
    endDate: undefined,
    time: "09:00",
    duration: 1,
    address: "",
    jobNotes: "",
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [scheduleJob, setScheduleJob] = useState(false);

  const handleSave = () => {
    if (!clientInfo.name.trim()) {
      Alert.alert("Error", "Please enter a client name");
      return;
    }

    // If user enabled job scheduling, validate job fields
    if (scheduleJob) {
      if (!job.service.trim()) {
        Alert.alert("Error", "Please enter a service/job description");
        return;
      }

      if (!job.address.trim()) {
        Alert.alert("Error", "Please enter a job location");
        return;
      }

      // Validate end date if provided
      if (job.endDate && job.endDate < job.date) {
        Alert.alert("Error", "End date must be after start date");
        return;
      }
    }

    // TODO: Save the client and job data
    const message = scheduleJob
      ? "Client and job added successfully!"
      : "Client added successfully!";

    Alert.alert("Success", message, [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleCancel = () => {
    if (
      clientInfo.name ||
      clientInfo.email ||
      clientInfo.phone ||
      clientInfo.address ||
      clientInfo.notes ||
      job.service ||
      job.address ||
      job.jobNotes
    ) {
      Alert.alert(
        "Discard Changes?",
        "Are you sure you want to discard this new client and job?",
        [
          { text: "Keep Editing", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => router.back(),
          },
        ]
      );
    } else {
      router.back();
    }
  };

  const JobTypeChip = ({
    type,
    label,
  }: {
    type: "one-time" | "recurring";
    label: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.jobTypeChip,
        {
          backgroundColor:
            job.jobType === type ? colors.tint : colors.background,
          borderColor: colors.tint,
        },
      ]}
      onPress={() => setJob({ ...job, jobType: type })}
      activeOpacity={0.7}
    >
      <ThemedText
        style={[
          styles.jobTypeChipText,
          {
            color: job.jobType === type ? "#FFFFFF" : colors.text,
          },
        ]}
      >
        {label}
      </ThemedText>
    </TouchableOpacity>
  );

  const RecurrenceChip = ({
    type,
    label,
  }: {
    type: "daily" | "weekly" | "biweekly" | "monthly";
    label: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.recurrenceChip,
        {
          backgroundColor:
            job.recurrence === type ? colors.tint : colors.background,
          borderColor: colors.tint,
        },
      ]}
      onPress={() => setJob({ ...job, recurrence: type })}
      activeOpacity={0.7}
    >
      <ThemedText
        style={[
          styles.recurrenceChipText,
          {
            color: job.recurrence === type ? "#FFFFFF" : colors.text,
          },
        ]}
      >
        {label}
      </ThemedText>
    </TouchableOpacity>
  );

  const InputField = ({
    label,
    value,
    onChangeText,
    placeholder,
    multiline = false,
    icon,
    required = false,
  }: {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    multiline?: boolean;
    icon?: string;
    required?: boolean;
  }) => (
    <ThemedView style={styles.inputContainer}>
      <ThemedView style={styles.inputHeader}>
        {icon && (
          <IconSymbol name={icon as any} size={20} color={colors.icon} />
        )}
        <ThemedText style={styles.inputLabel}>
          {label}
          {required && <ThemedText style={styles.required}> *</ThemedText>}
        </ThemedText>
      </ThemedView>
      <TextInput
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          {
            color: colors.text,
            backgroundColor: colors.background,
            borderColor: colors.icon + "40",
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.icon}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
      />
    </ThemedView>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.backButton}>
          <IconSymbol name="xmark" size={24} color={colors.tint} />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          Add Client
        </ThemedText>
        <TouchableOpacity onPress={handleSave} style={styles.actionButton}>
          <ThemedText style={[styles.actionText, { color: colors.tint }]}>
            Save
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Basic Information</ThemedText>

          <InputField
            label="Client Name"
            value={clientInfo.name}
            onChangeText={(text) =>
              setClientInfo({ ...clientInfo, name: text })
            }
            placeholder="John Smith"
            icon="person.fill"
            required
          />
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
            placeholder="123 Main St, City, State 12345"
            icon="location.fill"
          />
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Additional Notes</ThemedText>

          <InputField
            label="Internal Notes"
            value={clientInfo.notes}
            onChangeText={(text) =>
              setClientInfo({ ...clientInfo, notes: text })
            }
            placeholder="Add any notes about this client..."
            multiline
            icon="note.text"
          />
        </ThemedView>

        <ThemedView style={styles.divider} />

        <ThemedView style={styles.section}>
          <ThemedView style={styles.scheduleJobHeader}>
            <ThemedView>
              <ThemedText style={styles.sectionTitle}>
                Schedule a Job
              </ThemedText>
              <ThemedText style={styles.sectionSubtitle}>
                Add a job now or schedule later
              </ThemedText>
            </ThemedView>
            <TouchableOpacity
              style={[
                styles.scheduleToggle,
                {
                  backgroundColor: scheduleJob
                    ? colors.tint
                    : "rgba(128, 128, 128, 0.2)",
                },
              ]}
              onPress={() => setScheduleJob(!scheduleJob)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.scheduleToggleThumb,
                  scheduleJob && styles.scheduleToggleThumbActive,
                ]}
              />
            </TouchableOpacity>
          </ThemedView>

          {scheduleJob && (
            <>
              <InputField
                label="Service / Job Description"
                value={job.service}
                onChangeText={(text) => setJob({ ...job, service: text })}
                placeholder="e.g., Lawn Mowing, House Cleaning"
                icon="wrench.and.screwdriver.fill"
                required
              />

              <ThemedView style={styles.inputContainer}>
                <ThemedView style={styles.inputHeader}>
                  <IconSymbol name="repeat" size={20} color={colors.icon} />
                  <ThemedText style={styles.inputLabel}>Job Type</ThemedText>
                </ThemedView>
                <ThemedView style={styles.jobTypeContainer}>
                  <JobTypeChip type="one-time" label="One-Time" />
                  <JobTypeChip type="recurring" label="Recurring" />
                </ThemedView>
              </ThemedView>

              {job.jobType === "recurring" && (
                <ThemedView style={styles.inputContainer}>
                  <ThemedView style={styles.inputHeader}>
                    <IconSymbol
                      name="arrow.clockwise"
                      size={20}
                      color={colors.icon}
                    />
                    <ThemedText style={styles.inputLabel}>
                      Recurrence
                    </ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.recurrenceContainer}>
                    <RecurrenceChip type="daily" label="Daily" />
                    <RecurrenceChip type="weekly" label="Weekly" />
                    <RecurrenceChip type="biweekly" label="Bi-Weekly" />
                    <RecurrenceChip type="monthly" label="Monthly" />
                  </ThemedView>
                </ThemedView>
              )}

              <ThemedView style={styles.dateRow}>
                <ThemedView style={[styles.inputContainer, styles.dateInput]}>
                  <ThemedView style={styles.inputHeader}>
                    <IconSymbol name="calendar" size={20} color={colors.icon} />
                    <ThemedText style={styles.inputLabel}>
                      {job.jobType === "recurring" ? "Start Date" : "Date"}{" "}
                      <ThemedText style={styles.required}>*</ThemedText>
                    </ThemedText>
                  </ThemedView>
                  <TouchableOpacity
                    style={[styles.input, { borderColor: colors.icon + "40" }]}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <ThemedText>{formatDate(job.date)}</ThemedText>
                  </TouchableOpacity>
                </ThemedView>

                {job.jobType === "recurring" && (
                  <ThemedView style={[styles.inputContainer, styles.dateInput]}>
                    <ThemedView style={styles.inputHeader}>
                      <IconSymbol
                        name="calendar.badge.clock"
                        size={20}
                        color={colors.icon}
                      />
                      <ThemedText style={styles.inputLabel}>
                        End Date
                      </ThemedText>
                    </ThemedView>
                    <TouchableOpacity
                      style={[
                        styles.input,
                        { borderColor: colors.icon + "40" },
                      ]}
                      onPress={() => setShowEndDatePicker(true)}
                    >
                      <ThemedText style={job.endDate ? {} : { opacity: 0.5 }}>
                        {job.endDate ? formatDate(job.endDate) : "No end date"}
                      </ThemedText>
                    </TouchableOpacity>
                  </ThemedView>
                )}
              </ThemedView>

              <ThemedView style={styles.timeRow}>
                <ThemedView style={[styles.inputContainer, styles.timeInput]}>
                  <ThemedView style={styles.inputHeader}>
                    <IconSymbol
                      name="clock.fill"
                      size={20}
                      color={colors.icon}
                    />
                    <ThemedText style={styles.inputLabel}>
                      Time <ThemedText style={styles.required}>*</ThemedText>
                    </ThemedText>
                  </ThemedView>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: colors.text,
                        backgroundColor: colors.background,
                        borderColor: colors.icon + "40",
                      },
                    ]}
                    value={job.time}
                    onChangeText={(text) => setJob({ ...job, time: text })}
                    placeholder="09:00"
                    placeholderTextColor={colors.icon}
                  />
                </ThemedView>

                <ThemedView style={[styles.inputContainer, styles.timeInput]}>
                  <ThemedView style={styles.inputHeader}>
                    <IconSymbol name="timer" size={20} color={colors.icon} />
                    <ThemedText style={styles.inputLabel}>
                      Duration (hrs){" "}
                      <ThemedText style={styles.required}>*</ThemedText>
                    </ThemedText>
                  </ThemedView>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: colors.text,
                        backgroundColor: colors.background,
                        borderColor: colors.icon + "40",
                      },
                    ]}
                    value={job.duration.toString()}
                    onChangeText={(text) =>
                      setJob({ ...job, duration: parseFloat(text) || 1 })
                    }
                    placeholder="1"
                    placeholderTextColor={colors.icon}
                    keyboardType="decimal-pad"
                  />
                </ThemedView>
              </ThemedView>

              <InputField
                label="Job Location"
                value={job.address}
                onChangeText={(text) => setJob({ ...job, address: text })}
                placeholder="123 Main St, City, State 12345"
                icon="location.fill"
                required
              />

              <InputField
                label="Job Notes"
                value={job.jobNotes}
                onChangeText={(text) => setJob({ ...job, jobNotes: text })}
                placeholder="Special instructions or notes for this job..."
                multiline
                icon="note.text"
              />
            </>
          )}
        </ThemedView>
      </ScrollView>

      {/* Start Date Picker Modal */}
      <CalendarModal
        visible={showDatePicker}
        selectedDate={job.date}
        jobs={SAMPLE_JOBS}
        onClose={() => setShowDatePicker(false)}
        onDateSelect={(date) => setJob({ ...job, date })}
        onMonthChange={(date) => setJob({ ...job, date })}
      />

      {/* End Date Picker Modal */}
      <CalendarModal
        visible={showEndDatePicker}
        selectedDate={job.endDate || job.date}
        jobs={SAMPLE_JOBS}
        onClose={() => setShowEndDatePicker(false)}
        onDateSelect={(date) => setJob({ ...job, endDate: date })}
        onMonthChange={(date) => setJob({ ...job, endDate: date })}
      />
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
    borderBottomWidth: 1,
    borderBottomColor: "rgba(128, 128, 128, 0.1)",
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
    paddingTop: 20,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    opacity: 0.6,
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
  required: {
    color: "#FF3B30",
  },
  input: {
    fontSize: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  inputMultiline: {
    height: 100,
    textAlignVertical: "top",
  },
  requiredNote: {
    fontSize: 13,
    opacity: 0.6,
    paddingHorizontal: 20,
    marginTop: -8,
    marginBottom: 20,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(128, 128, 128, 0.2)",
    marginVertical: 24,
    marginHorizontal: 20,
  },
  jobTypeContainer: {
    flexDirection: "row",
    gap: 12,
  },
  jobTypeChip: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
  },
  jobTypeChipText: {
    fontSize: 15,
    fontWeight: "600",
  },
  recurrenceContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  recurrenceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  recurrenceChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  timeRow: {
    flexDirection: "row",
    gap: 12,
  },
  timeInput: {
    flex: 1,
  },
  dateRow: {
    flexDirection: "row",
    gap: 12,
  },
  dateInput: {
    flex: 1,
  },
  scheduleJobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  scheduleToggle: {
    width: 56,
    height: 32,
    borderRadius: 16,
    padding: 2,
    justifyContent: "center",
  },
  scheduleToggleThumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  scheduleToggleThumbActive: {
    alignSelf: "flex-end",
  },
});
