import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, ChevronDown, User, Calendar as CalendarIcon, Clock } from 'lucide-react-native';
import { Colors } from '@/constants/Colors';

interface NewJobModalProps {
  visible: boolean;
  onClose: () => void;
  onSave?: (job: JobData) => void;
  customers?: { id: string; name: string; address: string }[];
  theme?: 'light' | 'dark';
}

interface JobData {
  customerId: string;
  customerName: string;
  date: string;
  time: string;
  duration: string;
  notes: string;
  serviceType: string;
}

export function NewJobModal({ visible, onClose, onSave, customers = [], theme: themeProp }: NewJobModalProps) {
  const colorScheme = useColorScheme();
  const theme = themeProp ?? colorScheme ?? 'light';
  const themeColors = Colors[theme];

  const [showCustomerPicker, setShowCustomerPicker] = useState(false);
  const [formData, setFormData] = useState<JobData>({
    customerId: '',
    customerName: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    duration: '60',
    notes: '',
    serviceType: 'Pool',
  });

  const serviceTypes = ['Pool', 'Lawn', 'HVAC', 'Other'];
  const durations = ['30', '60', '90', '120', '180', '240'];

  const handleSave = () => {
    if (onSave && formData.customerId && formData.date && formData.time) {
      onSave(formData);
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData({
      customerId: '',
      customerName: '',
      date: new Date().toISOString().split('T')[0],
      time: '09:00',
      duration: '60',
      notes: '',
      serviceType: 'Pool',
    });
    setShowCustomerPicker(false);
    onClose();
  };

  const selectCustomer = (customer: { id: string; name: string; address: string }) => {
    setFormData({ ...formData, customerId: customer.id, customerName: customer.name });
    setShowCustomerPicker(false);
  };

  const isFormValid = formData.customerId && formData.date && formData.time;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
        <KeyboardAvoidingView
          style={[styles.container, { backgroundColor: themeColors.background }]}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: themeColors.border, backgroundColor: themeColors.background }]}>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>New Job</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <X size={24} color={themeColors.text} />
          </TouchableOpacity>
        </View>

        {/* Form */}
        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          {/* Customer Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Customer <Text style={styles.required}>*</Text>
            </Text>

            <TouchableOpacity
              style={[
                styles.customerPicker,
                {
                  backgroundColor: themeColors.surface,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={() => setShowCustomerPicker(true)}
            >
              <View style={styles.customerPickerContent}>
                {formData.customerName ? (
                  <>
                    <User size={20} color={themeColors.primary} />
                    <Text style={[styles.customerPickerText, { color: themeColors.text }]}>
                      {formData.customerName}
                    </Text>
                  </>
                ) : (
                  <Text style={[styles.customerPickerPlaceholder, { color: themeColors.inactive }]}>
                    Select a customer
                  </Text>
                )}
              </View>
              <ChevronDown size={20} color={themeColors.inactive} />
            </TouchableOpacity>
          </View>

          {/* Date & Time */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Schedule</Text>

            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Date <Text style={styles.required}>*</Text>
                </Text>
                <View
                  style={[
                    styles.inputWithIcon,
                    {
                      backgroundColor: themeColors.surface,
                      borderColor: themeColors.border,
                    },
                  ]}
                >
                  <CalendarIcon size={18} color={themeColors.inactive} />
                  <TextInput
                    style={[
                      styles.inputWithIconText,
                      {
                        color: themeColors.text,
                      },
                    ]}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={themeColors.inactive}
                    value={formData.date}
                    onChangeText={(text) => setFormData({ ...formData, date: text })}
                  />
                </View>
              </View>

              <View style={styles.flex1}>
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Time <Text style={styles.required}>*</Text>
                </Text>
                <View
                  style={[
                    styles.inputWithIcon,
                    {
                      backgroundColor: themeColors.surface,
                      borderColor: themeColors.border,
                    },
                  ]}
                >
                  <Clock size={18} color={themeColors.inactive} />
                  <TextInput
                    style={[
                      styles.inputWithIconText,
                      {
                        color: themeColors.text,
                      },
                    ]}
                    placeholder="HH:MM"
                    placeholderTextColor={themeColors.inactive}
                    value={formData.time}
                    onChangeText={(text) => setFormData({ ...formData, time: text })}
                  />
                </View>
              </View>
            </View>

            <Text style={[styles.label, { color: themeColors.text }]}>
              Estimated Duration (minutes)
            </Text>
            <View style={styles.durationContainer}>
              {durations.map((duration) => (
                <TouchableOpacity
                  key={duration}
                  style={[
                    styles.durationButton,
                    {
                      backgroundColor:
                        formData.duration === duration
                          ? themeColors.primary
                          : themeColors.surface,
                      borderColor: themeColors.border,
                    },
                  ]}
                  onPress={() => setFormData({ ...formData, duration })}
                >
                  <Text
                    style={[
                      styles.durationButtonText,
                      {
                        color:
                          formData.duration === duration ? '#FFFFFF' : themeColors.text,
                      },
                    ]}
                  >
                    {duration}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Service Type */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: themeColors.text }]}>Service Type</Text>
            <View style={styles.serviceTypeContainer}>
              {serviceTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.serviceTypeButton,
                    {
                      backgroundColor:
                        formData.serviceType === type
                          ? themeColors.primary
                          : themeColors.surface,
                      borderColor: themeColors.border,
                    },
                  ]}
                  onPress={() => setFormData({ ...formData, serviceType: type })}
                >
                  <Text
                    style={[
                      styles.serviceTypeButtonText,
                      {
                        color:
                          formData.serviceType === type ? '#FFFFFF' : themeColors.text,
                      },
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: themeColors.text }]}>Notes</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: themeColors.surface,
                  color: themeColors.text,
                  borderColor: themeColors.border,
                },
              ]}
              placeholder="Special instructions or notes..."
              placeholderTextColor={themeColors.inactive}
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: themeColors.border }]}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton, { borderColor: themeColors.border }]}
            onPress={handleClose}
          >
            <Text style={[styles.cancelButtonText, { color: themeColors.text }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              styles.saveButton,
              { backgroundColor: themeColors.primary },
              !isFormValid && styles.disabledButton,
            ]}
            onPress={handleSave}
            disabled={!isFormValid}
          >
            <Text style={styles.saveButtonText}>Create Job</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Customer Picker Modal */}
      <Modal
        visible={showCustomerPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCustomerPicker(false)}
      >
        <View style={styles.pickerOverlay}>
          <View style={[styles.pickerContainer, { backgroundColor: themeColors.surface }]}>
            <View style={[styles.pickerHeader, { borderBottomColor: themeColors.border }]}>
              <Text style={[styles.pickerTitle, { color: themeColors.text }]}>
                Select Customer
              </Text>
              <TouchableOpacity onPress={() => setShowCustomerPicker(false)}>
                <X size={24} color={themeColors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.pickerList}>
              {customers.length === 0 ? (
                <View style={styles.emptyState}>
                  <User size={48} color={themeColors.inactive} />
                  <Text style={[styles.emptyStateText, { color: themeColors.text }]}>
                    No customers found
                  </Text>
                  <Text style={[styles.emptyStateSubtext, { color: themeColors.inactive }]}>
                    Add a customer first to create a job
                  </Text>
                </View>
              ) : (
                customers.map((customer) => (
                  <TouchableOpacity
                    key={customer.id}
                    style={[
                      styles.customerItem,
                      { borderBottomColor: themeColors.border },
                    ]}
                    onPress={() => selectCustomer(customer)}
                  >
                    <View style={styles.customerItemContent}>
                      <User size={20} color={themeColors.primary} />
                      <View style={styles.customerItemText}>
                        <Text style={[styles.customerItemName, { color: themeColors.text }]}>
                          {customer.name}
                        </Text>
                        <Text
                          style={[
                            styles.customerItemAddress,
                            { color: themeColors.text },
                          ]}
                        >
                          {customer.address}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    position: 'absolute',
    right: 20,
    padding: 4,
  },
  form: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 12,
  },
  required: {
    color: '#EF4444',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  customerPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  customerPickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerPickerText: {
    fontSize: 16,
    fontWeight: '500',
  },
  customerPickerPlaceholder: {
    fontSize: 16,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  inputWithIconText: {
    flex: 1,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  durationContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  durationButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  durationButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  serviceTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  serviceTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  serviceTypeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {},
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  disabledButton: {
    opacity: 0.5,
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  pickerContainer: {
    maxHeight: '70%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  pickerList: {
    maxHeight: 400,
  },
  customerItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  customerItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customerItemText: {
    flex: 1,
  },
  customerItemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  customerItemAddress: {
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
});
