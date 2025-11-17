import { StyleSheet, TouchableOpacity, Alert, ScrollView } from "react-native";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";

interface SettingsItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  isDanger?: boolean;
  showChevron?: boolean;
}

function SettingsItem({ icon, title, subtitle, onPress, isDanger = false, showChevron = true }: SettingsItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  return (
    <TouchableOpacity 
      style={[
        styles.settingsItem,
        { backgroundColor: colors.background }
      ]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <ThemedView style={styles.settingsItemLeft}>
        <IconSymbol 
          name={icon as any} 
          size={24} 
          color={isDanger ? '#FF3B30' : colors.tint} 
        />
        <ThemedView style={styles.settingsItemText}>
          <ThemedText 
            style={[
              styles.settingsItemTitle,
              isDanger && { color: '#FF3B30' }
            ]}
          >
            {title}
          </ThemedText>
          {subtitle && (
            <ThemedText style={styles.settingsItemSubtitle}>
              {subtitle}
            </ThemedText>
          )}
        </ThemedView>
      </ThemedView>
      {showChevron && (
        <IconSymbol 
          name="chevron.right" 
          size={20} 
          color={colors.icon} 
        />
      )}
    </TouchableOpacity>
  );
}

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <ThemedView style={styles.section}>
      <ThemedText style={styles.sectionTitle}>{title}</ThemedText>
      <ThemedView style={styles.sectionContent}>
        {children}
      </ThemedView>
    </ThemedView>
  );
}

export default function MoreScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handleAccountSettings = () => {
    Alert.alert('Account Settings', 'Navigate to account settings');
  };

  const handleProfile = () => {
    Alert.alert('Profile', 'Navigate to profile');
  };

  const handleNotifications = () => {
    Alert.alert('Notifications', 'Manage notification preferences');
  };

  const handleAppearance = () => {
    Alert.alert('Appearance', 'Change app theme');
  };

  const handlePrivacy = () => {
    Alert.alert('Privacy', 'Manage privacy settings');
  };

  const handleHelpCenter = () => {
    Alert.alert('Help Center', 'View help documentation');
  };

  const handleAbout = () => {
    Alert.alert('About FlexRoute', 'Version 1.0.0');
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => console.log('Logged out') }
      ]
    );
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">More</ThemedText>
      </ThemedView>

      <SettingsSection title="Account">
        <SettingsItem
          icon="person.circle.fill"
          title="Account Settings"
          subtitle="Manage your account"
          onPress={handleAccountSettings}
        />
        <SettingsItem
          icon="person.fill"
          title="Profile"
          subtitle="Edit your profile information"
          onPress={handleProfile}
        />
      </SettingsSection>

      <SettingsSection title="Preferences">
        <SettingsItem
          icon="bell.fill"
          title="Notifications"
          subtitle="Manage notification settings"
          onPress={handleNotifications}
        />
        <SettingsItem
          icon="paintbrush.fill"
          title="Appearance"
          subtitle="Customize app theme"
          onPress={handleAppearance}
        />
        <SettingsItem
          icon="lock.fill"
          title="Privacy"
          subtitle="Control your privacy"
          onPress={handlePrivacy}
        />
      </SettingsSection>

      <SettingsSection title="Support">
        <SettingsItem
          icon="questionmark.circle.fill"
          title="Help Center"
          subtitle="Get help and support"
          onPress={handleHelpCenter}
        />
        <SettingsItem
          icon="info.circle.fill"
          title="About"
          subtitle="App version and info"
          onPress={handleAbout}
        />
      </SettingsSection>

      <SettingsSection title="">
        <SettingsItem
          icon="rectangle.portrait.and.arrow.right"
          title="Logout"
          onPress={handleLogout}
          isDanger={true}
          showChevron={false}
        />
      </SettingsSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    opacity: 0.6,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionContent: {
    paddingHorizontal: 16,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingsItemText: {
    flex: 1,
  },
  settingsItemTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingsItemSubtitle: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 2,
  },
});

