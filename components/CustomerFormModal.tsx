import Colors from '@/constants/Colors';
import { Customer } from '@/constants/MockData';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface CustomerFormData {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    serviceType: 'Pool' | 'Lawn' | 'HVAC';
    scheduleType: 'recurring' | 'one-time';
    recurringFrequency: 'weekly' | 'biweekly' | 'monthly';
    recurringDay: string;
    oneTimeDate: string;
    preferredTime: string;
    notes: string;
    gateCode: string;
}

interface CustomerFormModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (customer: Partial<Customer> & { email?: string; phone?: string; scheduleType?: string; recurringFrequency?: string; recurringDay?: string; oneTimeDate?: string; preferredTime?: string; gateCode?: string }) => void;
    editingCustomer?: Customer | null;
}

export default function CustomerFormModal({ visible, onClose, onSubmit, editingCustomer }: CustomerFormModalProps) {
    const [step, setStep] = useState(1);

    const getInitialFormData = (): CustomerFormData => {
        if (editingCustomer) {
            // Parse address into components
            const addressParts = editingCustomer.address.split(', ');
            const street = addressParts[0] || '';
            const city = addressParts[1] || '';
            const stateZip = addressParts[2]?.split(' ') || ['FL', ''];

            // Extract gate code from notes if present
            const gateCodeMatch = editingCustomer.notes.match(/Gate code: (\d+)/);
            const gateCode = gateCodeMatch ? gateCodeMatch[1] : '';
            const notes = editingCustomer.notes.replace(/\nGate code: \d+/, '').trim();

            return {
                name: editingCustomer.name,
                email: '',
                phone: '',
                address: street,
                city: city,
                state: stateZip[0] || 'FL',
                zipCode: stateZip[1] || '',
                serviceType: editingCustomer.serviceType,
                scheduleType: 'recurring',
                recurringFrequency: 'weekly',
                recurringDay: 'Monday',
                oneTimeDate: '',
                preferredTime: '9:00 AM',
                notes: notes,
                gateCode: gateCode,
            };
        }
        return {
            name: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            state: 'FL',
            zipCode: '',
            serviceType: 'Lawn',
            scheduleType: 'recurring',
            recurringFrequency: 'weekly',
            recurringDay: 'Monday',
            oneTimeDate: '',
            preferredTime: '9:00 AM',
            notes: '',
            gateCode: '',
        };
    };

    const [formData, setFormData] = useState<CustomerFormData>(getInitialFormData());

    // Reset form when editingCustomer changes
    React.useEffect(() => {
        if (visible) {
            setFormData(getInitialFormData());
            setStep(1);
            setErrors({});
        }
    }, [visible, editingCustomer]);

    const [errors, setErrors] = useState<Partial<Record<keyof CustomerFormData, string>>>({});

    const updateField = (field: keyof CustomerFormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const validateStep = (stepNumber: number): boolean => {
        const newErrors: Partial<Record<keyof CustomerFormData, string>> = {};

        if (stepNumber === 1) {
            if (!formData.name.trim()) newErrors.name = 'Name is required';
            // Email and phone only required for new customers
            if (!editingCustomer) {
                if (!formData.email.trim()) {
                    newErrors.email = 'Email is required';
                } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                    newErrors.email = 'Invalid email format';
                }
                if (!formData.phone.trim()) {
                    newErrors.phone = 'Phone is required';
                } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
                    newErrors.phone = 'Invalid phone number';
                }
            } else {
                // For editing, validate only if provided
                if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                    newErrors.email = 'Invalid email format';
                }
                if (formData.phone.trim() && !/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
                    newErrors.phone = 'Invalid phone number';
                }
            }
        } else if (stepNumber === 2) {
            if (!formData.address.trim()) newErrors.address = 'Address is required';
            if (!formData.city.trim()) newErrors.city = 'City is required';
            if (!formData.zipCode.trim()) newErrors.zipCode = 'ZIP code is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(step)) {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        setStep(step - 1);
    };

    const handleSubmit = () => {
        console.log('CustomerFormModal: handleSubmit called');
        if (!validateStep(step)) {
            console.log('CustomerFormModal: Validation failed');
            return;
        }

        const fullAddress = `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}`;
        console.log('CustomerFormModal: Submitting address:', fullAddress);

        onSubmit({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            address: fullAddress,
            serviceType: formData.serviceType,
            status: 'Pending',
            notes: formData.notes + (formData.gateCode ? `\nGate code: ${formData.gateCode}` : ''),
            scheduleType: formData.scheduleType,
            recurringFrequency: formData.scheduleType === 'recurring' ? formData.recurringFrequency : undefined,
            recurringDay: formData.scheduleType === 'recurring' ? formData.recurringDay : undefined,
            oneTimeDate: formData.scheduleType === 'one-time' ? formData.oneTimeDate : undefined,
            preferredTime: formData.preferredTime,
            gateCode: formData.gateCode,
        });

        // Reset form
        setStep(1);
        setFormData({
            name: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            state: 'FL',
            zipCode: '',
            serviceType: 'Lawn',
            scheduleType: 'recurring',
            recurringFrequency: 'weekly',
            recurringDay: 'Monday',
            oneTimeDate: '',
            preferredTime: '9:00 AM',
            notes: '',
            gateCode: '',
        });
        setErrors({});
    };

    const handleClose = () => {
        setStep(1);
        setErrors({});
        onClose();
    };

    const renderStepIndicator = () => (
        <View style={styles.stepIndicator}>
            {[1, 2, 3, 4].map((s) => (
                <View key={s} style={styles.stepRow}>
                    <View style={[styles.stepDot, s <= step && styles.stepDotActive]}>
                        {s < step ? (
                            <Ionicons name="checkmark" size={12} color="#fff" />
                        ) : (
                            <Text style={[styles.stepNumber, s <= step && styles.stepNumberActive]}>{s}</Text>
                        )}
                    </View>
                    {s < 4 && <View style={[styles.stepLine, s < step && styles.stepLineActive]} />}
                </View>
            ))}
        </View>
    );

    const renderStep1 = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Contact Information</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name *</Text>
                <TextInput
                    style={[styles.input, errors.name && styles.inputError]}
                    value={formData.name}
                    onChangeText={(v) => updateField('name', v)}
                    placeholder="John Smith"
                    placeholderTextColor={Colors.textSecondary}
                />
                {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Email *</Text>
                <TextInput
                    style={[styles.input, errors.email && styles.inputError]}
                    value={formData.email}
                    onChangeText={(v) => updateField('email', v)}
                    placeholder="john@example.com"
                    placeholderTextColor={Colors.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone Number *</Text>
                <TextInput
                    style={[styles.input, errors.phone && styles.inputError]}
                    value={formData.phone}
                    onChangeText={(v) => updateField('phone', v)}
                    placeholder="(239) 555-0123"
                    placeholderTextColor={Colors.textSecondary}
                    keyboardType="phone-pad"
                />
                {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
            </View>
        </View>
    );

    const renderStep2 = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Service Address</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Street Address *</Text>
                <TextInput
                    style={[styles.input, errors.address && styles.inputError]}
                    value={formData.address}
                    onChangeText={(v) => updateField('address', v)}
                    placeholder="123 Main St"
                    placeholderTextColor={Colors.textSecondary}
                />
                {errors.address && <Text style={styles.errorText}>{errors.address}</Text>}
            </View>

            <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 2, marginRight: 8 }]}>
                    <Text style={styles.label}>City *</Text>
                    <TextInput
                        style={[styles.input, errors.city && styles.inputError]}
                        value={formData.city}
                        onChangeText={(v) => updateField('city', v)}
                        placeholder="Cape Coral"
                        placeholderTextColor={Colors.textSecondary}
                    />
                    {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}
                </View>

                <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={styles.label}>State</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.state}
                        onChangeText={(v) => updateField('state', v)}
                        placeholder="FL"
                        placeholderTextColor={Colors.textSecondary}
                    />
                </View>
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>ZIP Code *</Text>
                <TextInput
                    style={[styles.input, errors.zipCode && styles.inputError]}
                    value={formData.zipCode}
                    onChangeText={(v) => updateField('zipCode', v)}
                    placeholder="33904"
                    placeholderTextColor={Colors.textSecondary}
                    keyboardType="number-pad"
                />
                {errors.zipCode && <Text style={styles.errorText}>{errors.zipCode}</Text>}
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Gate Code (optional)</Text>
                <TextInput
                    style={styles.input}
                    value={formData.gateCode}
                    onChangeText={(v) => updateField('gateCode', v)}
                    placeholder="1234"
                    placeholderTextColor={Colors.textSecondary}
                    keyboardType="number-pad"
                />
            </View>
        </View>
    );

    const renderStep3 = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Service Type</Text>

            <View style={styles.serviceOptions}>
                {(['Lawn', 'Pool', 'HVAC'] as const).map((type) => (
                    <TouchableOpacity
                        key={type}
                        style={[
                            styles.serviceOption,
                            formData.serviceType === type && styles.serviceOptionActive
                        ]}
                        onPress={() => updateField('serviceType', type)}
                    >
                        <Ionicons
                            name={type === 'Lawn' ? 'leaf' : type === 'Pool' ? 'water' : 'construct'}
                            size={32}
                            color={formData.serviceType === type ? Colors.primary : Colors.textSecondary}
                        />
                        <Text style={[
                            styles.serviceOptionText,
                            formData.serviceType === type && styles.serviceOptionTextActive
                        ]}>{type}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Notes (optional)</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={formData.notes}
                    onChangeText={(v) => updateField('notes', v)}
                    placeholder="Special instructions, pet information, etc."
                    placeholderTextColor={Colors.textSecondary}
                    multiline
                    numberOfLines={4}
                />
            </View>
        </View>
    );

    const renderStep4 = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Schedule</Text>

            <View style={styles.scheduleTypeContainer}>
                <TouchableOpacity
                    style={[
                        styles.scheduleTypeOption,
                        formData.scheduleType === 'recurring' && styles.scheduleTypeActive
                    ]}
                    onPress={() => updateField('scheduleType', 'recurring')}
                >
                    <Ionicons
                        name="repeat"
                        size={24}
                        color={formData.scheduleType === 'recurring' ? Colors.primary : Colors.textSecondary}
                    />
                    <Text style={[
                        styles.scheduleTypeText,
                        formData.scheduleType === 'recurring' && styles.scheduleTypeTextActive
                    ]}>Recurring</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.scheduleTypeOption,
                        formData.scheduleType === 'one-time' && styles.scheduleTypeActive
                    ]}
                    onPress={() => updateField('scheduleType', 'one-time')}
                >
                    <Ionicons
                        name="calendar"
                        size={24}
                        color={formData.scheduleType === 'one-time' ? Colors.primary : Colors.textSecondary}
                    />
                    <Text style={[
                        styles.scheduleTypeText,
                        formData.scheduleType === 'one-time' && styles.scheduleTypeTextActive
                    ]}>One-time</Text>
                </TouchableOpacity>
            </View>

            {formData.scheduleType === 'recurring' ? (
                <>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Frequency</Text>
                        <View style={styles.frequencyOptions}>
                            {(['weekly', 'biweekly', 'monthly'] as const).map((freq) => (
                                <TouchableOpacity
                                    key={freq}
                                    style={[
                                        styles.frequencyOption,
                                        formData.recurringFrequency === freq && styles.frequencyOptionActive
                                    ]}
                                    onPress={() => updateField('recurringFrequency', freq)}
                                >
                                    <Text style={[
                                        styles.frequencyText,
                                        formData.recurringFrequency === freq && styles.frequencyTextActive
                                    ]}>
                                        {freq.charAt(0).toUpperCase() + freq.slice(1)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Preferred Day</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={styles.dayOptions}>
                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                                    <TouchableOpacity
                                        key={day}
                                        style={[
                                            styles.dayOption,
                                            formData.recurringDay === day && styles.dayOptionActive
                                        ]}
                                        onPress={() => updateField('recurringDay', day)}
                                    >
                                        <Text style={[
                                            styles.dayText,
                                            formData.recurringDay === day && styles.dayTextActive
                                        ]}>
                                            {day.slice(0, 3)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>
                    </View>
                </>
            ) : (
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Service Date</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.oneTimeDate}
                        onChangeText={(v) => updateField('oneTimeDate', v)}
                        placeholder="MM/DD/YYYY"
                        placeholderTextColor={Colors.textSecondary}
                    />
                </View>
            )}

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Preferred Time</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.timeOptions}>
                        {['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'].map((time) => (
                            <TouchableOpacity
                                key={time}
                                style={[
                                    styles.timeOption,
                                    formData.preferredTime === time && styles.timeOptionActive
                                ]}
                                onPress={() => updateField('preferredTime', time)}
                            >
                                <Text style={[
                                    styles.timeText,
                                    formData.preferredTime === time && styles.timeTextActive
                                ]}>
                                    {time}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>
            </View>
        </View>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color={Colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{editingCustomer ? 'Edit Customer' : 'New Customer'}</Text>
                    <View style={styles.closeButton} />
                </View>

                {renderStepIndicator()}

                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                    {step === 4 && renderStep4()}
                </ScrollView>

                <View style={styles.footer}>
                    {step > 1 && (
                        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
                            <Text style={styles.backButtonText}>Back</Text>
                        </TouchableOpacity>
                    )}
                    {step < 4 ? (
                        <TouchableOpacity
                            style={[styles.nextButton, step === 1 && styles.nextButtonFull]}
                            onPress={handleNext}
                        >
                            <Text style={styles.nextButtonText}>Next</Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                            <Text style={styles.submitButtonText}>{editingCustomer ? 'Save Changes' : 'Create Customer (Debug)'}</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    closeButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
    },
    stepIndicator: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    stepDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.surfaceHighlight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepDotActive: {
        backgroundColor: Colors.primary,
    },
    stepNumber: {
        fontSize: 12,
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    stepNumberActive: {
        color: '#fff',
    },
    stepLine: {
        width: 40,
        height: 2,
        backgroundColor: Colors.surfaceHighlight,
        marginHorizontal: 4,
    },
    stepLineActive: {
        backgroundColor: Colors.primary,
    },
    scrollView: {
        flex: 1,
    },
    stepContent: {
        padding: 16,
    },
    stepTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
        marginBottom: 8,
    },
    input: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: Colors.text,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    inputError: {
        borderColor: Colors.error,
    },
    errorText: {
        color: Colors.error,
        fontSize: 12,
        marginTop: 4,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
    },
    serviceOptions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    serviceOption: {
        flex: 1,
        alignItems: 'center',
        padding: 16,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        marginHorizontal: 4,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    serviceOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight,
    },
    serviceOptionText: {
        marginTop: 8,
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    serviceOptionTextActive: {
        color: Colors.primary,
    },
    scheduleTypeContainer: {
        flexDirection: 'row',
        marginBottom: 24,
    },
    scheduleTypeOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        marginHorizontal: 4,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    scheduleTypeActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight,
    },
    scheduleTypeText: {
        marginLeft: 8,
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    scheduleTypeTextActive: {
        color: Colors.primary,
    },
    frequencyOptions: {
        flexDirection: 'row',
    },
    frequencyOption: {
        flex: 1,
        padding: 12,
        backgroundColor: Colors.surface,
        borderRadius: 8,
        marginHorizontal: 4,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    frequencyOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight,
    },
    frequencyText: {
        fontSize: 14,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    frequencyTextActive: {
        color: Colors.primary,
    },
    dayOptions: {
        flexDirection: 'row',
        paddingVertical: 4,
    },
    dayOption: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: Colors.surface,
        borderRadius: 8,
        marginRight: 8,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    dayOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight,
    },
    dayText: {
        fontSize: 14,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    dayTextActive: {
        color: Colors.primary,
    },
    timeOptions: {
        flexDirection: 'row',
        paddingVertical: 4,
    },
    timeOption: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: Colors.surface,
        borderRadius: 8,
        marginRight: 8,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    timeOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight,
    },
    timeText: {
        fontSize: 14,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    timeTextActive: {
        color: Colors.primary,
    },
    footer: {
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    backButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        marginRight: 8,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    backButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    nextButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        bottom: 8,
    },
    nextButtonFull: {
        flex: 1,
    },
    nextButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    submitButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: Colors.success,
        alignItems: 'center',
    },
    submitButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});
