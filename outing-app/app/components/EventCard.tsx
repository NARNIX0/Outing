import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Event } from '../types';
import { theme } from '../styles/theme';
import { formatTime, getUserInitial, getAvatarColor } from '../utils/helpers';
import { useFriends } from '../hooks/useFriends';
import { useEvents } from '../hooks/useEvents';

interface EventCardProps {
  event: Event;
  onTap: (event: Event) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - theme.spacing.LG * 2;
const CARD_HEIGHT = 500;

export default function EventCard({ event, onTap }: EventCardProps) {
  const { allUsers } = useFriends();
  const { getEventById } = useEvents();

  // Get the latest event data from context to ensure we have up-to-date attendeeIds
  // Use useMemo to recalculate when event or context changes
  const latestEvent = useMemo(() => {
    return getEventById(event.id) || event;
  }, [event.id, getEventById, event]);

  // Get attendee users (max 3 for display)
  // Filter out any attendee IDs that don't exist in allUsers
  // This ensures we only count attendees that actually exist
  const allAttendees = useMemo(() => {
    return (latestEvent.attendeeIds || [])
      .map(id => allUsers.find(u => u.id === id))
      .filter((user): user is NonNullable<typeof user> => user !== undefined);
  }, [latestEvent.attendeeIds, allUsers]);
  
  const attendees = useMemo(() => allAttendees.slice(0, 3), [allAttendees]);
  // Only show remaining count based on filtered attendees, not raw attendeeIds
  const remainingCount = useMemo(() => Math.max(0, allAttendees.length - attendees.length), [allAttendees.length, attendees.length]);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onTap(event)}
      style={styles.container}
    >
      {/* Event Image */}
      <Image
        source={{ uri: latestEvent.image || 'https://via.placeholder.com/400x300?text=Event' }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Gradient Overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.9)']}
        style={styles.gradient}
      />

      {/* Category Badge */}
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryText}>{latestEvent.category}</Text>
      </View>

      {/* Attendee Avatars */}
      {attendees.length > 0 && (
        <View style={styles.attendeesContainer}>
          {attendees.map((attendee, index) => (
            <View
              key={attendee?.id || index}
              style={[
                styles.avatar,
                {
                  backgroundColor: attendee ? getAvatarColor(attendee.id) : theme.colors.GRAY,
                  marginLeft: index > 0 ? -8 : 0,
                },
              ]}
            >
              <Text style={styles.avatarText}>
                {attendee ? getUserInitial(attendee) : '?'}
              </Text>
            </View>
          ))}
          {remainingCount > 0 && (
            <View style={[styles.avatar, styles.moreAvatar]}>
              <Text style={styles.avatarText}>+{remainingCount}</Text>
            </View>
          )}
        </View>
      )}

      {/* Event Details Overlay */}
      <View style={styles.detailsContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {latestEvent.title}
        </Text>
        <View style={styles.metaContainer}>
          <Text style={styles.metaText}>
            🕐 {formatTime(latestEvent.time)}
          </Text>
          <Text style={styles.metaText}>
            📍 {latestEvent.location}
          </Text>
          <Text style={styles.metaText}>
            💰 {latestEvent.price}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: theme.colors.WHITE,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
    ...theme.shadows.md,
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  categoryBadge: {
    position: 'absolute',
    top: theme.spacing.MD,
    right: theme.spacing.MD,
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
  attendeesContainer: {
    position: 'absolute',
    top: theme.spacing.MD,
    left: theme.spacing.MD,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.BROWN,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.WHITE,
  },
  moreAvatar: {
    backgroundColor: theme.colors.GRAY,
  },
  avatarText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.TINY,
    fontWeight: '600',
  },
  detailsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: theme.spacing.LG,
  },
  title: {
    fontSize: theme.fontSize.H2,
    fontWeight: 'bold',
    color: theme.colors.WHITE,
    marginBottom: theme.spacing.SM,
  },
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.SM,
  },
  metaText: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.WHITE,
    opacity: 0.9,
  },
});
