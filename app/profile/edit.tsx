import { Colors as ColorsConstants } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, AlertCircle, User, Mail, Phone, Briefcase, Save } from 'lucide-react-native';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState, useEffect } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';

export default function EditProfileScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const Colors = ColorsConstants[theme];
  const styles = useMemo(() => createStyles(Colors, theme), [Colors, theme]);

  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');

  // Load user data
  useEffect(() => {
    if (user) {
      setFirstName(user.user_metadata?.first_name || '');
      setLastName(user.user_metadata?.last_name || '');
      setEmail(user.email || '');
      setPhone(user.user_metadata?.phone || '');
      setCompany(user.user_metadata?.company || '');
    }
  }, [user]);

  const handleSaveChanges = async () => {
    setError('');
    setSuccess('');

    // Validation
    if (!firstName.trim() || !lastName.trim()) {
      setError('First name and last name are required');
      return;
    }

    setLoading(true);
    try {
      // Update user metadata
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.trim(),
          company: company.trim(),
          full_name: `${firstName.trim()} ${lastName.trim()}`,
        },
      });

      if (updateError) throw updateError;

      setSuccess('Profile updated successfully!');

      // Show success message and navigate back after a short delay
      setTimeout(() => {
        router.back();
      }, 1500);
    } catch (error: any) {
      console.error('Profile update error:', error);
      setError(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

        <SafeAreaView edges={['top']} style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={styles.headerSpacer} />
        </View>

        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Profile Avatar */}
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {firstName[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
                  {lastName[0]?.toUpperCase() || ''}
                </Text>
              </View>
              <TouchableOpacity style={styles.changePhotoButton}>
                <Text style={styles.changePhotoText}>Change Photo</Text>
              </TouchableOpacity>
            </View>

            {/* Success Message */}
            {success ? (
              <View style={styles.successContainer}>
                <Save size={20} color={Colors.success} />
                <Text style={styles.successText}>{success}</Text>
              </View>
            ) : null}

            {/* Error Message */}
            {error ? (
              <View style={styles.errorContainer}>
                <AlertCircle size={20} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Form Section */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Personal Information</Text>

              {/* First Name */}
              <View style={styles.inputContainer}>
                <View style={styles.inputLabelRow}>
                  <User size={18} color={Colors.textSecondary} />
                  <Text style={styles.label}>First Name</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your first name"
                  placeholderTextColor={Colors.textSecondary}
                  value={firstName}
                  onChangeText={(text) => {
                    setFirstName(text);
                    if (error) setError('');
                  }}
                  autoCapitalize="words"
                  textContentType="givenName"
                />
              </View>

              {/* Last Name */}
              <View style={styles.inputContainer}>
                <View style={styles.inputLabelRow}>
                  <User size={18} color={Colors.textSecondary} />
                  <Text style={styles.label}>Last Name</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your last name"
                  placeholderTextColor={Colors.textSecondary}
                  value={lastName}
                  onChangeText={(text) => {
                    setLastName(text);
                    if (error) setError('');
                  }}
                  autoCapitalize="words"
                  textContentType="familyName"
                />
              </View>

              {/* Email (Read-only) */}
              <View style={styles.inputContainer}>
                <View style={styles.inputLabelRow}>
                  <Mail size={18} color={Colors.textSecondary} />
                  <Text style={styles.label}>Email</Text>
                </View>
                <View style={styles.readOnlyInputContainer}>
                  <TextInput
                    style={[styles.input, styles.readOnlyInput]}
                    value={email}
                    editable={false}
                  />
                  <Text style={styles.readOnlyBadge}>Verified</Text>
                </View>
                <Text style={styles.helperText}>
                  Contact support to change your email address
                </Text>
              </View>
            </View>

            {/* Contact Section */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Contact Information</Text>

              {/* Phone */}
              <View style={styles.inputContainer}>
                <View style={styles.inputLabelRow}>
                  <Phone size={18} color={Colors.textSecondary} />
                  <Text style={styles.label}>Phone Number</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="(555) 123-4567"
                  placeholderTextColor={Colors.textSecondary}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                />
              </View>

              {/* Company */}
              <View style={styles.inputContainer}>
                <View style={styles.inputLabelRow}>
                  <Briefcase size={18} color={Colors.textSecondary} />
                  <Text style={styles.label}>Company Name</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your company name"
                  placeholderTextColor={Colors.textSecondary}
                  value={company}
                  onChangeText={setCompany}
                  autoCapitalize="words"
                  textContentType="organizationName"
                />
              </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, loading && styles.saveButtonDisabled]}
              onPress={handleSaveChanges}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Save size={20} color="#fff" />
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.bottomPadding} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
    </>
  );
}

const createStyles = (Colors: any, theme: 'light' | 'dark') =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    safeArea: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },
    backButton: {
      padding: 8,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: Colors.text,
    },
    headerSpacer: {
      width: 40,
    },
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 24,
    },
    avatarContainer: {
      alignItems: 'center',
      marginBottom: 32,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: Colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    avatarText: {
      color: '#FFFFFF',
      fontSize: 36,
      fontWeight: 'bold',
    },
    changePhotoButton: {
      paddingVertical: 8,
      paddingHorizontal: 16,
    },
    changePhotoText: {
      fontSize: 14,
      fontWeight: '600',
      color: Colors.primary,
    },
    successContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme === 'dark' ? 'rgba(34, 197, 94, 0.1)' : '#dcfce7',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      gap: 8,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: theme === 'dark' ? 'rgba(34, 197, 94, 0.3)' : '#86efac',
    },
    successText: {
      flex: 1,
      fontSize: 14,
      color: Colors.success,
      lineHeight: 20,
    },
    errorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : '#fee2e2',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      gap: 8,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.3)' : '#fecaca',
    },
    errorText: {
      flex: 1,
      fontSize: 14,
      color: Colors.error,
      lineHeight: 20,
    },
    formSection: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: Colors.text,
      marginBottom: 16,
    },
    inputContainer: {
      marginBottom: 20,
    },
    inputLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: Colors.text,
    },
    input: {
      backgroundColor: Colors.surface,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      fontSize: 16,
      borderWidth: 1,
      borderColor: Colors.border,
      color: Colors.text,
    },
    readOnlyInputContainer: {
      position: 'relative',
    },
    readOnlyInput: {
      backgroundColor: Colors.surfaceHighlight,
      color: Colors.textSecondary,
    },
    readOnlyBadge: {
      position: 'absolute',
      right: 16,
      top: 14,
      fontSize: 12,
      fontWeight: '600',
      color: Colors.success,
      backgroundColor: theme === 'dark' ? 'rgba(34, 197, 94, 0.1)' : '#dcfce7',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    helperText: {
      fontSize: 12,
      color: Colors.textSecondary,
      marginTop: 6,
      marginLeft: 4,
    },
    saveButton: {
      backgroundColor: Colors.primary,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8,
      shadowColor: Colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    saveButtonDisabled: {
      opacity: 0.7,
    },
    saveButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
    },
    bottomPadding: {
      height: 40,
    },
  });
