import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Event } from '../types';
import { theme } from '../styles/theme';
import { REMINDER_OPTIONS } from '../utils/constants';
import { useAuth } from '../hooks/useAuth';
import { AppContext } from '../context/AppContext';
import Button from './common/Button';

interface SetReminderModalProps {
  event: Event | null;
  visible: boolean;
  onClose: () => void;
  onSave?: () => void;
}

export default function SetReminderModal({
  event,
  visible,
  onClose,
  onSave,
}: SetReminderModalProps) {
  const { user } = useAuth();
  const context = React.useContext(AppContext);
  const [selectedTime, setSelectedTime] = useState<number | null>(null);

  if (!event || !user || !context) return null;

  const handleSave = async () => {
    if (!selectedTime) return;

    try {
      const eventTime = new Date(event.date).getTime();
      const reminderTime = eventTime - selectedTime;

      await context.addReminder({
        eventId: event.id,
        userId: user.id,
        timeBefore: selectedTime,
        notified: false,
        scheduledTime: reminderTime,
      });

      Alert.alert('Success', 'Reminder set! ✓');
      setSelectedTime(null);
      onSave?.();
      onClose();
    } catch (error) {
      console.error('Error setting reminder:', error);
      Alert.alert('Error', 'Failed to set reminder. Please try again.');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Set Reminder</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Reminder Options */}
        <View style={styles.optionsContainer}>
          {REMINDER_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.ms}
              style={[
                styles.optionButton,
                selectedTime === option.ms && styles.optionButtonSelected,
              ]}
              onPress={() => setSelectedTime(option.ms)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  selectedTime === option.ms && styles.optionTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Submit Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="Set Reminder"
            onPress={handleSave}
            variant="primary"
            disabled={!selectedTime}
            style={styles.submitButton}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.CREAM,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.LG,
    backgroundColor: theme.colors.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.CREAM,
  },
  title: {
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
    color: theme.colors.DARK_BROWN,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.BROWN,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.H3,
    fontWeight: 'bold',
  },
  optionsContainer: {
    padding: theme.spacing.LG,
    gap: theme.spacing.MD,
  },
  optionButton: {
    paddingVertical: theme.spacing.LG,
    paddingHorizontal: theme.spacing.LG,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.WHITE,
    borderWidth: 2,
    borderColor: theme.colors.CREAM,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  optionButtonSelected: {
    backgroundColor: theme.colors.PRIMARY_GREEN,
    borderColor: theme.colors.PRIMARY_GREEN,
  },
  optionText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
  buttonContainer: {
    padding: theme.spacing.LG,
    backgroundColor: theme.colors.WHITE,
    borderTopWidth: 1,
    borderTopColor: theme.colors.CREAM,
  },
  submitButton: {
    width: '100%',
  },
});
