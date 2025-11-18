import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { SAMPLE_JOBS } from "@/data/sample-jobs";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Job } from "@/types/schedule";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface ClientData {
  name: string;
  totalJobs: number;
  upcomingJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  lastJobDate: Date | null;
  nextJobDate: Date | null;
  email?: string;
  phone?: string;
  address?: string;
}

type FilterType = "all" | "active" | "inactive";

function getClientData(jobs: Job[]): ClientData[] {
  const clientMap = new Map<string, ClientData>();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  jobs.forEach((job) => {
    const existing = clientMap.get(job.client);
    const jobDate = new Date(job.date);
    jobDate.setHours(0, 0, 0, 0);

    if (existing) {
      existing.totalJobs++;
      if (job.status === "scheduled" || job.status === "in-progress") {
        existing.upcomingJobs++;
        if (!existing.nextJobDate || jobDate < existing.nextJobDate) {
          existing.nextJobDate = jobDate;
        }
      }
      if (job.status === "completed") existing.completedJobs++;
      if (job.status === "cancelled") existing.cancelledJobs++;
      if (!existing.lastJobDate || jobDate > existing.lastJobDate) {
        existing.lastJobDate = jobDate;
      }
    } else {
      clientMap.set(job.client, {
        name: job.client,
        totalJobs: 1,
        upcomingJobs:
          job.status === "scheduled" || job.status === "in-progress" ? 1 : 0,
        completedJobs: job.status === "completed" ? 1 : 0,
        cancelledJobs: job.status === "cancelled" ? 1 : 0,
        lastJobDate: jobDate,
        nextJobDate:
          job.status === "scheduled" || job.status === "in-progress"
            ? jobDate
            : null,
        address: job.address,
      });
    }
  });

  return Array.from(clientMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

function ClientCard({
  client,
  onPress,
}: {
  client: ClientData;
  onPress: () => void;
}) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const formatDate = (date: Date | null) => {
    if (!date) return "N/A";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const jobDate = new Date(date);
    jobDate.setHours(0, 0, 0, 0);
    const diffTime = jobDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Tomorrow";
    if (diffDays === -1) return "Yesterday";
    if (diffDays > 0 && diffDays <= 7) return `In ${diffDays} days`;
    if (diffDays < 0 && diffDays >= -7) return `${Math.abs(diffDays)} days ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <TouchableOpacity
      style={[styles.clientCard, { backgroundColor: colors.background }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <ThemedView style={styles.clientCardHeader}>
        <ThemedView style={styles.clientAvatar}>
          <IconSymbol name="person.fill" size={24} color={colors.tint} />
        </ThemedView>
        <ThemedView style={styles.clientInfo}>
          <ThemedText style={styles.clientName}>{client.name}</ThemedText>
          {client.address && (
            <ThemedText style={styles.clientAddress} numberOfLines={1}>
              {client.address}
            </ThemedText>
          )}
        </ThemedView>
        <IconSymbol name="chevron.right" size={20} color={colors.icon} />
      </ThemedView>

      <ThemedView style={styles.clientStats}>
        <ThemedView style={styles.statItem}>
          <ThemedText style={styles.statValue}>
            {client.upcomingJobs}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Upcoming</ThemedText>
        </ThemedView>
        <ThemedView style={styles.statDivider} />
        <ThemedView style={styles.statItem}>
          <ThemedText style={styles.statValue}>
            {client.completedJobs}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Completed</ThemedText>
        </ThemedView>
        <ThemedView style={styles.statDivider} />
        <ThemedView style={styles.statItem}>
          <ThemedText style={styles.statValue}>{client.totalJobs}</ThemedText>
          <ThemedText style={styles.statLabel}>Total</ThemedText>
        </ThemedView>
      </ThemedView>

      {client.nextJobDate && (
        <ThemedView style={styles.nextJobBadge}>
          <IconSymbol name="calendar" size={14} color={colors.tint} />
          <ThemedText style={styles.nextJobText}>
            Next: {formatDate(client.nextJobDate)}
          </ThemedText>
        </ThemedView>
      )}
    </TouchableOpacity>
  );
}

function FilterChip({
  label,
  count,
  isActive,
  onPress,
}: {
  label: string;
  count: number;
  isActive: boolean;
  onPress: () => void;
}) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <TouchableOpacity
      style={[
        styles.filterChip,
        {
          backgroundColor: isActive ? colors.tint : colors.background,
          borderColor: colors.tint,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <ThemedText
        style={[
          styles.filterChipText,
          {
            color: isActive ? "#FFFFFF" : colors.text,
          },
        ]}
      >
        {label} ({count})
      </ThemedText>
    </TouchableOpacity>
  );
}

export default function ClientsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");

  const clientsData = useMemo(() => getClientData(SAMPLE_JOBS), []);

  const filteredClients = useMemo(() => {
    let filtered = clientsData;

    // Apply filter
    if (filterType === "active") {
      filtered = filtered.filter((client) => client.upcomingJobs > 0);
    } else if (filterType === "inactive") {
      filtered = filtered.filter((client) => client.upcomingJobs === 0);
    }

    // Apply search
    if (searchQuery.trim()) {
      filtered = filtered.filter((client) =>
        client.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [clientsData, searchQuery, filterType]);

  const activeClientsCount = clientsData.filter(
    (c) => c.upcomingJobs > 0
  ).length;
  const inactiveClientsCount = clientsData.filter(
    (c) => c.upcomingJobs === 0
  ).length;

  const handleClientPress = (client: ClientData) => {
    router.push(`/client/${encodeURIComponent(client.name)}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topSpacing} />

      <ThemedView style={styles.searchContainer}>
        <IconSymbol
          name="magnifyingglass"
          size={20}
          color={colors.icon}
          style={styles.searchIcon}
        />
        <TextInput
          style={[
            styles.searchInput,
            {
              color: colors.text,
              backgroundColor: colors.background,
            },
          ]}
          placeholder="Search clients..."
          placeholderTextColor={colors.icon}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery("")}
            style={styles.clearButton}
          >
            <IconSymbol
              name="xmark.circle.fill"
              size={20}
              color={colors.icon}
            />
          </TouchableOpacity>
        )}
      </ThemedView>

      <ThemedView style={styles.header}>
        <ThemedText style={styles.headerText}>
          {filteredClients.length} client
          {filteredClients.length !== 1 ? "s" : ""}
        </ThemedText>
      </ThemedView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        <FilterChip
          label="All"
          count={clientsData.length}
          isActive={filterType === "all"}
          onPress={() => setFilterType("all")}
        />
        <FilterChip
          label="Active"
          count={activeClientsCount}
          isActive={filterType === "active"}
          onPress={() => setFilterType("active")}
        />
        <FilterChip
          label="Inactive"
          count={inactiveClientsCount}
          isActive={filterType === "inactive"}
          onPress={() => setFilterType("inactive")}
        />
      </ScrollView>

      <ScrollView
        style={styles.clientsList}
        contentContainerStyle={styles.clientsListContent}
      >
        {filteredClients.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <IconSymbol name="person.2.slash" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>No clients found</ThemedText>
            {searchQuery && (
              <ThemedText style={styles.emptySubtext}>
                Try adjusting your search
              </ThemedText>
            )}
          </ThemedView>
        ) : (
          filteredClients.map((client) => (
            <ClientCard
              key={client.name}
              client={client}
              onPress={() => handleClientPress(client)}
            />
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/client/new")}
        activeOpacity={0.8}
      >
        <IconSymbol name="plus" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSpacing: {
    paddingTop: 60,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(128, 128, 128, 0.2)",
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerText: {
    fontSize: 20,
    fontWeight: "600",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  clearButton: {
    padding: 4,
  },
  filterContainer: {
    maxHeight: 40,
    marginBottom: 16,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: "center",
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "600",
  },
  clientsList: {
    flex: 1,
  },
  clientsListContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  clientCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  clientCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  clientAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(128, 128, 128, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 2,
  },
  clientAddress: {
    fontSize: 13,
    opacity: 0.6,
  },
  clientStats: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(128, 128, 128, 0.1)",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(128, 128, 128, 0.1)",
  },
  nextJobBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  nextJobText: {
    fontSize: 13,
    opacity: 0.8,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#4A90E2",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
});
