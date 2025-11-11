import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { QUICK_ACTIONS } from "@/constants/schedule";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors } from "@/constants/theme";

interface QuickActionsModalProps {
  visible: boolean;
  onClose: () => void;
  onActionSelect: (actionId: number) => void;
}

export function QuickActionsModal({
  visible,
  onClose,
  onActionSelect,
}: QuickActionsModalProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  
  const handleActionPress = (actionId: number) => {
    onClose();
    onActionSelect(actionId);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1}>
          <ThemedView style={styles.quickActionsModal}>
            <ThemedText type="subtitle" style={styles.quickActionsTitle}>
              Quick Actions
            </ThemedText>
            <View style={styles.quickActionsList}>
              {QUICK_ACTIONS.map((action) => (
                <TouchableOpacity
                  key={action.id}
                  style={[styles.quickActionItem, { backgroundColor: colors.tertiaryBackground }]}
                  onPress={() => handleActionPress(action.id)}
                >
                  <View
                    style={[
                      styles.quickActionIcon,
                      { backgroundColor: action.color },
                    ]}
                  >
                    <IconSymbol
                      size={24}
                      name={action.icon as any}
                      color="#fff"
                    />
                  </View>
                  <ThemedText style={styles.quickActionText}>
                    {action.title}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </ThemedView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  quickActionsModal: {
    width: "90%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  quickActionsTitle: {
    fontSize: 20,
    marginBottom: 20,
    textAlign: "center",
  },
  quickActionsList: {
    gap: 12,
  },
  quickActionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 12,
    gap: 15,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  quickActionText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

