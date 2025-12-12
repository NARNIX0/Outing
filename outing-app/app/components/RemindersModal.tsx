import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../styles/theme';
import { useAuth } from '../hooks/useAuth';
import { useEvents } from '../hooks/useEvents';
import { AppContext } from '../context/AppContext';
import { formatDate, formatTime } from '../utils/helpers';
import { REMINDER_OPTIONS } from '../utils/constants';

interface RemindersModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function RemindersModal({
  visible,
  onClose,
}: RemindersModalProps) {
  const { user } = useAuth();
  const { allEvents, getEventById } = useEvents();
  const context = React.useContext(AppContext);

  if (!user || !context) return null;

  const reminders = user.reminders || [];
  const remindersWithEvents = reminders
    .map(reminder => {
      const event = getEventById(reminder.eventId);
      if (!event) return null;
      
      const reminderOption = REMINDER_OPTIONS.find(
        opt => opt.ms === reminder.timeBefore
      );
      const reminderLabel = reminderOption?.label || 'Custom reminder';
      
      return {
        reminder,
        event,
        reminderLabel,
      };
    })
    .filter((item): item is { reminder: any; event: any; reminderLabel: string } => item !== null)
    .sort((a, b) => {
      // Sort by event date (upcoming first)
      return a.event.date - b.event.date;
    });

  const handleRemoveReminder = (reminderId: string, eventTitle: string) => {
    Alert.alert(
      'Remove Reminder',
      `Remove reminder for "${eventTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await context.removeReminder(reminderId);
            } catch (error) {
              console.error('Error removing reminder:', error);
              Alert.alert('Error', 'Failed to remove reminder. Please try again.');
            }
          },
        },
      ]
    );
  };

  const renderReminderItem = ({ item }: { item: { reminder: any; event: any; reminderLabel: string } }) => {
    if (!item || !item.reminder || !item.event) return null;
    const { reminder, event, reminderLabel } = item;

    return (
      <View style={styles.reminderItem}>
        <View style={styles.reminderContent}>
          <Text style={styles.eventTitle} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={styles.eventDate}>
            {formatDate(event.date)} at {formatTime(event.time)}
          </Text>
          <Text style={styles.reminderLabel}>
            🔔 {reminderLabel}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveReminder(reminder.id, event.title)}
          activeOpacity={0.7}
        >
          <Text style={styles.removeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🔔</Text>
      <Text style={styles.emptyTitle}>No reminders set</Text>
      <Text style={styles.emptySubtitle}>
        Set reminders for events to get notified before they start
      </Text>
    </View>
  );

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
          <Text style={styles.title}>My Reminders</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Reminders List */}
        {remindersWithEvents.length > 0 ? (
          <FlatList
            data={remindersWithEvents}
            renderItem={renderReminderItem}
            keyExtractor={(item) => item.reminder.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          renderEmptyState()
        )}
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
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.BROWN,
  },
  title: {
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
    color: theme.colors.DARK_BROWN,
    flex: 1,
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
  listContent: {
    padding: theme.spacing.LG,
  },
  reminderItem: {
    flexDirection: 'row',
    backgroundColor: theme.colors.WHITE,
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.BROWN,
    marginBottom: theme.spacing.SM,
    ...theme.shadows.sm,
  },
  reminderContent: {
    flex: 1,
  },
  eventTitle: {
    fontSize: theme.fontSize.BODY,
    fontWeight: '600',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XS,
  },
  eventDate: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.GRAY,
    marginBottom: theme.spacing.XXS,
  },
  reminderLabel: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.PRIMARY_GREEN,
    fontWeight: '500',
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.ERROR,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: theme.spacing.SM,
  },
  removeButtonText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.BODY,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.XL,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.MD,
  },
  emptyTitle: {
    fontSize: theme.fontSize.H2,
    fontWeight: 'bold',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.SM,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.GRAY,
    textAlign: 'center',
  },
});

