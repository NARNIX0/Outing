import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Event } from '../types';
import { theme } from '../styles/theme';
import { formatDate, formatTime, getUserInitial, getAvatarColor } from '../utils/helpers';
import Button from './common/Button';
import { useEvents } from '../hooks/useEvents';
import { useAuth } from '../hooks/useAuth';
import { useFriends } from '../hooks/useFriends';
import SetReminderModal from './SetReminderModal';
import AttendeesModal from './AttendeesModal';

interface EventDetailsModalProps {
  event: Event | null;
  visible: boolean;
  onClose: () => void;
  onLike?: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function EventDetailsModal({
  event,
  visible,
  onClose,
  onLike,
}: EventDetailsModalProps) {
  const { likeEvent, unlikeEvent, getEventById } = useEvents();
  const { user } = useAuth();
  const { allUsers } = useFriends();
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showAttendeesModal, setShowAttendeesModal] = useState(false);

  if (!event) return null;

  // Get the latest event data from context to ensure we have up-to-date attendeeIds
  const latestEvent = getEventById(event.id) || event;

  const isLiked = user?.likedEventIds.includes(latestEvent.id) || false;

  const handleSave = async () => {
    if (isLiked) {
      await unlikeEvent(latestEvent.id);
    } else {
      await likeEvent(latestEvent.id);
      onLike?.();
    }
  };

  // Get attendee users
  // Filter out any attendee IDs that don't exist in allUsers
  // This ensures we only show attendees that actually exist
  const attendees = (latestEvent.attendeeIds || [])
    .map(id => allUsers.find(u => u.id === id))
    .filter((user): user is NonNullable<typeof user> => user !== undefined);

  const organizer = allUsers.find(u => u.id === latestEvent.organizerId);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Close Button */}
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Event Image */}
          <Image
            source={{ uri: latestEvent.image || 'https://via.placeholder.com/400x300?text=Event' }}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Title and Category */}
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{latestEvent.title}</Text>
              <View style={styles.badgeContainer}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{latestEvent.category}</Text>
                </View>
                <View style={styles.dateBadge}>
                  <Text style={styles.dateText}>{formatDate(latestEvent.date)}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Details Row */}
          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>🕐</Text>
              <Text style={styles.detailText}>{formatTime(latestEvent.time)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>📍</Text>
              <Text style={styles.detailText}>{latestEvent.location}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>💰</Text>
              <Text style={styles.detailText}>{latestEvent.price}</Text>
            </View>
          </View>

          {/* Description */}
          {latestEvent.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description}>{latestEvent.description}</Text>
            </View>
          )}

          {/* Who's Going */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Who's Going ({attendees.length})
              </Text>
              <TouchableOpacity
                onPress={() => setShowAttendeesModal(true)}
                style={styles.viewAllButton}
              >
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.attendeesList}>
              {attendees.slice(0, 6).map((attendee, index) => (
                <View key={attendee?.id || index} style={styles.attendeeItem}>
                  <View
                    style={[
                      styles.attendeeAvatar,
                      {
                        backgroundColor: attendee ? getAvatarColor(attendee.id) : theme.colors.GRAY,
                      },
                    ]}
                  >
                    <Text style={styles.attendeeInitial}>
                      {attendee ? getUserInitial(attendee) : '?'}
                    </Text>
                  </View>
                  <Text style={styles.attendeeName} numberOfLines={1}>
                    {attendee?.name || 'Unknown'}
                  </Text>
                </View>
              ))}
              {attendees.length > 6 && (
                <TouchableOpacity
                  onPress={() => setShowAttendeesModal(true)}
                  style={styles.moreAttendeesContainer}
                >
                  <Text style={styles.moreAttendees}>+{attendees.length - 6} more</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Organizer */}
          {organizer && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Organizer</Text>
              <View style={styles.organizerContainer}>
                <View
                  style={[
                    styles.organizerAvatar,
                    { backgroundColor: getAvatarColor(organizer.id) },
                  ]}
                >
                  <Text style={styles.organizerInitial}>
                    {getUserInitial(organizer)}
                  </Text>
                </View>
                <View style={styles.organizerInfo}>
                  <Text style={styles.organizerName}>{organizer.name}</Text>
                  {organizer.bio && (
                    <Text style={styles.organizerBio} numberOfLines={2}>
                      {organizer.bio}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          )}

          {/* Tags */}
          {latestEvent.tags && latestEvent.tags.length > 0 && (
            <View style={styles.section}>
              <View style={styles.tagsContainer}>
                {latestEvent.tags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Bottom Actions */}
        <View style={styles.actionsContainer}>
          <Button
            title={isLiked ? '❤️ Saved Event' : '🤍 Save Event'}
            onPress={handleSave}
            variant="primary"
            style={styles.saveButton}
          />
          <Button
            title="🔔 Set Reminder"
            onPress={() => setShowReminderModal(true)}
            variant="secondary"
            style={styles.reminderButton}
          />
        </View>
      </SafeAreaView>

      {/* Set Reminder Modal */}
      <SetReminderModal
        event={latestEvent}
        visible={showReminderModal}
        onClose={() => setShowReminderModal(false)}
        onSave={() => setShowReminderModal(false)}
      />

      {/* Attendees Modal */}
      <AttendeesModal
        event={latestEvent}
        visible={showAttendeesModal}
        onClose={() => setShowAttendeesModal(false)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.CREAM,
  },
  closeButton: {
    position: 'absolute',
    top: theme.spacing.LG,
    right: theme.spacing.LG,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.BROWN,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    ...theme.shadows.md,
  },
  closeButtonText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.H3,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing.XL,
  },
  image: {
    width: SCREEN_WIDTH,
    height: 300,
  },
  header: {
    padding: theme.spacing.LG,
  },
  titleContainer: {
    marginBottom: theme.spacing.MD,
  },
  title: {
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.SM,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: theme.spacing.SM,
  },
  categoryBadge: {
    backgroundColor: theme.colors.PRIMARY_GREEN,
    paddingVertical: theme.spacing.XS,
    paddingHorizontal: theme.spacing.SM,
    borderRadius: theme.borderRadius.md,
  },
  categoryText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.CAPTION,
    fontWeight: '600',
  },
  dateBadge: {
    backgroundColor: theme.colors.BROWN,
    paddingVertical: theme.spacing.XS,
    paddingHorizontal: theme.spacing.SM,
    borderRadius: theme.borderRadius.md,
  },
  dateText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.CAPTION,
    fontWeight: '600',
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.LG,
    paddingBottom: theme.spacing.LG,
    gap: theme.spacing.MD,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.XS,
  },
  detailIcon: {
    fontSize: theme.fontSize.BODY,
  },
  detailText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
  },
  section: {
    paddingHorizontal: theme.spacing.LG,
    marginBottom: theme.spacing.LG,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.SM,
  },
  viewAllButton: {
    paddingVertical: theme.spacing.XS,
    paddingHorizontal: theme.spacing.SM,
  },
  viewAllText: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.PRIMARY_GREEN,
    fontWeight: '600',
  },
  moreAttendeesContainer: {
    alignSelf: 'center',
    marginTop: theme.spacing.SM,
    padding: theme.spacing.SM,
  },
  sectionTitle: {
    fontSize: theme.fontSize.H3,
    fontWeight: '600',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.SM,
  },
  description: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
    lineHeight: 24,
  },
  attendeesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.MD,
  },
  attendeeItem: {
    alignItems: 'center',
    width: 80,
  },
  attendeeAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.BROWN,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.XS,
  },
  attendeeInitial: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.BODY,
    fontWeight: '600',
  },
  attendeeName: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.DARK_BROWN,
    textAlign: 'center',
  },
  moreAttendees: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.PRIMARY_GREEN,
    fontWeight: '600',
    alignSelf: 'center',
    marginTop: theme.spacing.SM,
  },
  organizerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.WHITE,
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  organizerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.BROWN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.MD,
  },
  organizerInitial: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.H3,
    fontWeight: '600',
  },
  organizerInfo: {
    flex: 1,
  },
  organizerName: {
    fontSize: theme.fontSize.H3,
    fontWeight: '600',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XS,
  },
  organizerBio: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.GRAY,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.SM,
  },
  tag: {
    backgroundColor: theme.colors.WHITE,
    paddingVertical: theme.spacing.XS,
    paddingHorizontal: theme.spacing.SM,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.PRIMARY_GREEN,
  },
  tagText: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.PRIMARY_GREEN,
  },
  actionsContainer: {
    padding: theme.spacing.LG,
    backgroundColor: theme.colors.WHITE,
    borderTopWidth: 1,
    borderTopColor: theme.colors.CREAM,
    gap: theme.spacing.SM,
  },
  saveButton: {
    width: '100%',
  },
  reminderButton: {
    width: '100%',
  },
});
