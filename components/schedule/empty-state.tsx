import { StyleSheet, TouchableOpacity, View } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";

interface EmptyStateProps {
  icon: string;
  message: string;
  actionText: string;
  onAction: () => void;
}

export function EmptyState({
  icon,
  message,
  actionText,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.emptyState}>
      <IconSymbol size={64} name={icon as any} color="#CCC" />
      <ThemedText style={styles.emptyText}>{message}</ThemedText>
      <TouchableOpacity style={styles.emptyActionButton} onPress={onAction}>
        <ThemedText style={styles.emptyActionText}>{actionText}</ThemedText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 15,
    marginBottom: 20,
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
  emptyActionButton: {
    backgroundColor: "#4A90E2",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  emptyActionText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});

