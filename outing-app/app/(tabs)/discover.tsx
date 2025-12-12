import React, { useState, useMemo, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
  Platform,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { StatusBar } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useEvents } from '../hooks/useEvents';
import { Event } from '../types';
import { AppContext } from '../context/AppContext';
import * as Storage from '../utils/storage';
import { theme } from '../styles/theme';
import { CATEGORIES } from '../utils/constants';
import EventCardSwipeable from '../components/EventCardSwipeable';
import EventDetailsModal from '../components/EventDetailsModal';
import RemindersModal from '../components/RemindersModal';
import Button from '../components/common/Button';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - theme.spacing.LG * 2;

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { eventsByCategory, likeEvent, unlikeEvent, isLoading, getEventById } = useEvents();
  const context = useContext(AppContext);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showRemindersModal, setShowRemindersModal] = useState(false);

  // Get filtered events (exclude already liked and discarded)
  const availableEvents = useMemo(() => {
    if (isLoading) return [];
    const categoryEvents = eventsByCategory(selectedCategory);
    const likedIds = user?.likedEventIds || [];
    const discardedIds = user?.discardedEventIds || [];
    const excludedIds = new Set([...likedIds, ...discardedIds]);

    return categoryEvents.filter(event => !excludedIds.has(event.id));
  }, [eventsByCategory, selectedCategory, user?.likedEventIds, user?.discardedEventIds, isLoading]);

  // Reset card index when category changes
  useEffect(() => {
    setCurrentCardIndex(0);
  }, [selectedCategory]);

  // Ensure index is always valid when availableEvents changes
  useEffect(() => {
    if (availableEvents.length > 0 && currentCardIndex >= availableEvents.length) {
      setCurrentCardIndex(Math.max(0, availableEvents.length - 1));
    }
  }, [availableEvents.length, currentCardIndex]);

  // Get current event, ensuring we use the latest from context
  const currentEvent = useMemo(() => {
    const event = availableEvents[currentCardIndex];
    if (!event) return null;
    // Get the latest event data from context to ensure we have up-to-date attendeeIds
    return getEventById(event.id) || event;
  }, [availableEvents, currentCardIndex, getEventById]);

  const handleSwipeRight = async (eventId: string) => {
    const currentIndex = currentCardIndex;
    const isLastEvent = currentIndex >= availableEvents.length - 1;
    
    // If NOT at the last event, increment index FIRST to show the next event
    // This prevents the flash because we're already showing the next event
    // before the current one gets filtered out
    if (!isLastEvent) {
      setCurrentCardIndex(currentIndex + 1);
    }
    // If at the last event, stay at the same index (it will become the new last after filtering)
    
    // Then like the event (this saves to storage and will filter it out)
    try {
      await likeEvent(eventId);
      // After liking, the array shrinks
      // If we incremented, we're now at the correct next event
      // If we stayed (last event), the useEffect will ensure we're in bounds
    } catch (error) {
      console.error('Error liking event:', error);
      // If like failed, revert the index
      if (!isLastEvent) {
        setCurrentCardIndex(currentIndex);
      }
      return;
    }
  };

  const handleSwipeLeft = async () => {
    // Optionally track discarded events
    if (currentEvent && user) {
      const discardedIds = user.discardedEventIds || [];
      if (!discardedIds.includes(currentEvent.id)) {
        // Update user's discarded events (this would need to be added to context)
        // For now, just move to next card
      }
    }
    setCurrentCardIndex(prev => prev + 1);
  };

  const handleCardTap = (event: Event) => {
    // Get the latest event from context to ensure we have up-to-date data
    const latestEvent = getEventById(event.id) || event;
    setSelectedEvent(latestEvent);
    setShowDetailsModal(true);
  };

  const handleLikeButton = async () => {
    if (currentEvent) {
      await handleSwipeRight(currentEvent.id);
    }
  };

  const handleDislikeButton = async () => {
    if (currentEvent) {
      await handleSwipeLeft();
    }
  };

  const handleReset = async () => {
    // Reset card index and category
    setCurrentCardIndex(0);
    setSelectedCategory('All');
    
    // Clear all liked events for demo purposes
    if (user && context) {
      try {
        // Get all liked event IDs before clearing
        const likedEventIds = [...(user.likedEventIds || [])];
        
        // Create updated user with empty likedEventIds
        const updatedUser = {
          ...user,
          likedEventIds: [],
        };
        
        // Update context immediately
        context.setCurrentUser(updatedUser);
        
        // Remove user from all event attendees
        for (const eventId of likedEventIds) {
          const event = context.allEvents.find(e => e.id === eventId);
          if (event && event.attendeeIds.includes(user.id)) {
            const updatedEvent = {
              ...event,
              attendeeIds: event.attendeeIds.filter(id => id !== user.id),
            };
            await Storage.saveEvent(updatedEvent);
            context.setAllEvents(context.allEvents.map(e => e.id === eventId ? updatedEvent : e));
          }
        }
        
        // Save updated user to storage
        await Storage.saveUser(updatedUser);
      } catch (error) {
        console.error('Error resetting liked events:', error);
      }
    }
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedEvent(null);
  };

  const handleModalLike = async () => {
    if (selectedEvent) {
      await handleSwipeRight(selectedEvent.id);
      handleCloseModal();
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/gradient-bg.jpg')}
      style={styles.backgroundImage}
      imageStyle={styles.backgroundImageStyle}
    >
      <ExpoStatusBar style="dark" />
      <View style={styles.statusBarBackground} />
      <SafeAreaView style={styles.container} edges={[]}>
        {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover Events</Text>
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => setShowRemindersModal(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.notificationIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Category Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryContainer}
        contentContainerStyle={styles.categoryContent}
      >
        {CATEGORIES.map(category => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryTab,
              selectedCategory === category && styles.categoryTabActive,
            ]}
            onPress={() => handleCategoryChange(category)}
          >
            <Text
              style={[
                styles.categoryTabText,
                selectedCategory === category && styles.categoryTabTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Card Container */}
      <View style={styles.cardContainer}>
        {currentEvent ? (
          <>
            <View style={styles.cardWrapper}>
              <EventCardSwipeable
                event={currentEvent}
                onLike={handleSwipeRight}
                onDislike={handleSwipeLeft}
                onTap={handleCardTap}
              />
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.dislikeButton}
                onPress={handleDislikeButton}
                activeOpacity={0.7}
              >
                <Text style={styles.dislikeIcon}>✕</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.likeButton}
                onPress={handleLikeButton}
                activeOpacity={0.7}
              >
                <Text style={styles.likeIcon}>❤️</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          /* Empty State */
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No more events to discover!</Text>
            <Text style={styles.emptySubtitle}>
              Try changing filters or come back later
            </Text>
            <Button
              title="Reset & Browse Again"
              onPress={handleReset}
              variant="primary"
              style={styles.resetButton}
            />
          </View>
        )}
      </View>

      {/* Event Details Modal */}
      <EventDetailsModal
        event={selectedEvent}
        visible={showDetailsModal}
        onClose={handleCloseModal}
        onLike={handleModalLike}
      />

      {/* Reminders Modal */}
      <RemindersModal
        visible={showRemindersModal}
        onClose={() => setShowRemindersModal(false)}
      />
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
  },
  backgroundImageStyle: {
    opacity: 0.9,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  statusBarBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 50,
    backgroundColor: theme.colors.BROWN,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.LG,
    paddingTop: (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0) + theme.spacing.LG + 20,
    paddingBottom: theme.spacing.MD,
    backgroundColor: theme.colors.BROWN,
  },
  headerTitle: {
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
    color: theme.colors.WHITE,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.BROWN,
    borderWidth: 2,
    borderColor: theme.colors.WHITE,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  notificationIcon: {
    fontSize: theme.fontSize.BODY,
  },
  categoryContainer: {
    maxHeight: 60,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.BROWN,
    backgroundColor: theme.colors.WHITE,
  },
  categoryContent: {
    paddingHorizontal: theme.spacing.MD,
    paddingVertical: theme.spacing.SM,
    gap: theme.spacing.SM,
    alignItems: 'center',
  },
  categoryTab: {
    paddingVertical: theme.spacing.SM,
    paddingHorizontal: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.CREAM,
    borderWidth: 1,
    borderColor: theme.colors.BROWN,
    minHeight: 44,
    justifyContent: 'center',
  },
  categoryTabActive: {
    backgroundColor: theme.colors.PRIMARY_GREEN,
    borderColor: theme.colors.PRIMARY_GREEN,
  },
  categoryTabText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.BROWN,
    fontWeight: '500',
  },
  categoryTabTextActive: {
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.LG,
    paddingTop: theme.spacing.LG,
  },
  cardWrapper: {
    width: '100%',
    height: 500,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.XL,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.XL,
    marginTop: theme.spacing.SM,
    paddingBottom: theme.spacing.LG,
  },
  dislikeButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.BROWN,
    borderWidth: 2,
    borderColor: theme.colors.WHITE,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.md,
  },
  dislikeIcon: {
    fontSize: theme.fontSize.H2,
    color: theme.colors.WHITE,
    fontWeight: 'bold',
  },
  likeButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.BROWN,
    borderWidth: 2,
    borderColor: theme.colors.WHITE,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.md,
  },
  likeIcon: {
    fontSize: theme.fontSize.H2,
    color: theme.colors.WHITE,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.XL,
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
    marginBottom: theme.spacing.LG,
    textAlign: 'center',
  },
  resetButton: {
    marginTop: theme.spacing.MD,
  },
});
