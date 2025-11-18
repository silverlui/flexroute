import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ViewMode } from "@/types/schedule";
import {
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

interface ViewSelectorModalProps {
  visible: boolean;
  currentView: ViewMode;
  onClose: () => void;
  onViewSelect: (view: ViewMode) => void;
}

const VIEW_OPTIONS = [
  {
    id: "list" as ViewMode,
    label: "List View",
    icon: "list.bullet" as const,
  },
  {
    id: "day" as ViewMode,
    label: "Day View",
    icon: "calendar" as const,
  },
] as const;

export function ViewSelectorModal({
  visible,
  currentView,
  onClose,
  onViewSelect,
}: ViewSelectorModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const handleViewSelect = (view: ViewMode) => {
    onViewSelect(view);
    onClose();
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
        <View style={styles.modalContainer}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <ThemedView style={styles.modal}>
              <View style={styles.header}>
                <ThemedText type="defaultSemiBold" style={styles.title}>
                  Select View
                </ThemedText>
              </View>

              <View style={styles.optionsContainer}>
                {VIEW_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.option,
                      {
                        backgroundColor:
                          currentView === option.id
                            ? colors.tint + "15"
                            : "transparent",
                      },
                    ]}
                    onPress={() => handleViewSelect(option.id)}
                  >
                    <View style={styles.optionLeft}>
                      <IconSymbol
                        size={22}
                        name={option.icon}
                        color={
                          currentView === option.id
                            ? colors.tint
                            : colors.text
                        }
                      />
                      <ThemedText
                        style={[
                          styles.optionLabel,
                          currentView === option.id && { color: colors.tint },
                        ]}
                      >
                        {option.label}
                      </ThemedText>
                    </View>
                    {currentView === option.id && (
                      <IconSymbol
                        size={20}
                        name="checkmark.circle.fill"
                        color={colors.tint}
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </ThemedView>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "flex-end",
    paddingTop: 100,
    paddingRight: 20,
  },
  modal: {
    width: 200,
    borderRadius: 12,
    overflow: "hidden",
    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
    elevation: 8,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(128, 128, 128, 0.2)",
  },
  title: {
    fontSize: 15,
  },
  optionsContainer: {
    paddingVertical: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  optionLabel: {
    fontSize: 15,
  },
});

