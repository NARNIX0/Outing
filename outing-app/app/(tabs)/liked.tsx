import React, { useState, useMemo, useContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  RefreshControl,
  ImageBackground,
  Platform,
  StatusBar,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEvents } from '../hooks/useEvents';
import { useAuth } from '../hooks/useAuth';
import { AppContext } from '../context/AppContext';
import { Event } from '../types';
import * as Storage from '../utils/storage';
import { theme } from '../styles/theme';
import { formatDate } from '../utils/helpers';
import EventDetailsModal from '../components/EventDetailsModal';
import Button from '../components/common/Button';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = 12;
const PADDING = 16;
const ITEM_WIDTH = (SCREEN_WIDTH - PADDING * 2 - GRID_GAP) / 2;

type SortOption = 'recently' | 'date' | 'category';

export default function LikedScreen() {
  const insets = useSafeAreaInsets();
  const { allEvents } = useEvents();
  const { user } = useAuth();
  const context = useContext(AppContext);
  const [selectedSort, setSelectedSort] = useState<SortOption>('recently');
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [deletedEventId, setDeletedEventId] = useState<string | null>(null);
  const [undoTimeout, setUndoTimeout] = useState<NodeJS.Timeout | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [likedEvents, setLikedEvents] = useState<Event[]>([]);

  // Load liked events from storage
  const loadLikedEvents = async () => {
    try {
      if (user && context) {
        const sessionToken = await Storage.getSessionToken();
        if (sessionToken) {
          const refreshedUser = await Storage.getUser(sessionToken);
          if (refreshedUser && refreshedUser.likedEventIds) {
            // Filter events based on user's liked event IDs
            const events = allEvents.filter(e => refreshedUser.likedEventIds.includes(e.id));
            setLikedEvents(events);
          }
        }
      }
    } catch (error) {
      console.error('Error loading liked events:', error);
    }
  };

  // Load liked events on mount and when user or likedEventIds changes
  useEffect(() => {
    loadLikedEvents();
  }, [user?.id, user?.likedEventIds, allEvents.length]);

  // Sort events based on selected option
  const sortedEvents = useMemo(() => {
    const events = [...likedEvents];

    switch (selectedSort) {
      case 'recently':
        // Sort by when user added to likes (we'll use createdAt as proxy)
        // In a real app, you'd track when user liked it
        return events.sort((a, b) => b.createdAt - a.createdAt);
      case 'date':
        // Sort by event date (upcoming first)
        return events.sort((a, b) => a.date - b.date);
      case 'category':
        // Sort alphabetically by category
        return events.sort((a, b) => a.category.localeCompare(b.category));
      default:
        return events;
    }
  }, [likedEvents, selectedSort]);

  const handleEventTap = (event: Event) => {
    setSelectedEvent(event);
    setShowModal(true);
  };

  const handleDelete = async (eventId: string) => {
    // Store the deleted event ID for undo
    setDeletedEventId(eventId);

    // Remove from local state immediately for UI feedback
    setLikedEvents(prev => prev.filter(e => e.id !== eventId));

    // Remove from storage via context
    if (context?.unlikeEvent) {
      await context.unlikeEvent(eventId);
    }

    // Set up undo timeout (3 seconds)
    const timeout = setTimeout(() => {
      setDeletedEventId(null);
    }, 3000);
    setUndoTimeout(timeout);
  };

  const handleUndo = async () => {
    if (deletedEventId && undoTimeout) {
      clearTimeout(undoTimeout);
      // Re-add to likes via context
      if (context?.likeEvent) {
        await context.likeEvent(deletedEventId);
      }
      // Reload from storage to get updated list
      await loadLikedEvents();
      setDeletedEventId(null);
      setUndoTimeout(null);
    }
  };

  const handleLongPress = (event: Event) => {
    Alert.alert(
      'Remove Event',
      `Remove "${event.title}" from your liked events?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => handleDelete(event.id),
        },
      ]
    );
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedEvent(null);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Reload liked events directly from storage
      await loadLikedEvents();
      // Small delay to ensure UI updates
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const renderGridItem = ({ item }: { item: Event }) => {
    return (
      <TouchableOpacity
        style={styles.gridItem}
        onPress={() => handleEventTap(item)}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.8}
      >
        <Image
          source={{ uri: item.image || 'https://via.placeholder.com/400x300?text=Event' }}
          style={styles.gridImage}
          resizeMode="cover"
        />
        <View style={styles.dateBadge}>
          <Text style={styles.dateText}>{formatDate(item.date)}</Text>
        </View>
        <View style={styles.titleOverlay}>
          <Text style={styles.gridTitle} numberOfLines={2}>
            {item.title}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No saved events yet</Text>
      <Text style={styles.emptySubtitle}>
        Go to Discover tab to find events!
      </Text>
    </View>
  );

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
        <Text style={styles.headerTitle}>Liked Events</Text>
        
        {/* Sort Dropdown */}
        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort:</Text>
          <View style={styles.sortButtons}>
            <TouchableOpacity
              style={[
                styles.sortButton,
                selectedSort === 'recently' && styles.sortButtonActive,
              ]}
              onPress={() => setSelectedSort('recently')}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  selectedSort === 'recently' && styles.sortButtonTextActive,
                ]}
              >
                Recently
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.sortButton,
                selectedSort === 'date' && styles.sortButtonActive,
              ]}
              onPress={() => setSelectedSort('date')}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  selectedSort === 'date' && styles.sortButtonTextActive,
                ]}
              >
                By Date
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.sortButton,
                selectedSort === 'category' && styles.sortButtonActive,
              ]}
              onPress={() => setSelectedSort('category')}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  selectedSort === 'category' && styles.sortButtonTextActive,
                ]}
              >
                Category
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Grid List */}
      <FlatList
        data={sortedEvents}
        renderItem={renderGridItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.PRIMARY_GREEN]}
            tintColor={theme.colors.PRIMARY_GREEN}
          />
        }
      />

      {/* Undo Toast */}
      {deletedEventId && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>Removed from Likes</Text>
          <TouchableOpacity onPress={handleUndo} style={styles.undoButton}>
            <Text style={styles.undoText}>Undo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Event Details Modal */}
      <EventDetailsModal
        event={selectedEvent}
        visible={showModal}
        onClose={handleCloseModal}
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
    paddingHorizontal: PADDING,
    paddingTop: (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0) + theme.spacing.LG + 20,
    paddingBottom: theme.spacing.MD,
    backgroundColor: theme.colors.BROWN,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.BROWN,
  },
  headerTitle: {
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
    color: theme.colors.WHITE,
    marginBottom: theme.spacing.SM,
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.SM,
  },
  sortLabel: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.DARK_BROWN,
    fontWeight: '500',
  },
  sortButtons: {
    flexDirection: 'row',
    gap: theme.spacing.XS,
  },
  sortButton: {
    paddingVertical: theme.spacing.XS,
    paddingHorizontal: theme.spacing.SM,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.BROWN,
    borderWidth: 2,
    borderColor: theme.colors.WHITE,
  },
  sortButtonActive: {
    backgroundColor: theme.colors.BROWN,
    borderColor: theme.colors.WHITE,
  },
  sortButtonText: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.WHITE,
    fontWeight: '500',
  },
  sortButtonTextActive: {
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
  listContent: {
    padding: PADDING,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: GRID_GAP,
  },
  gridItem: {
    width: ITEM_WIDTH,
    height: ITEM_WIDTH * 1.2,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: theme.colors.WHITE,
    borderWidth: 1,
    borderColor: theme.colors.BROWN,
    ...theme.shadows.md,
  },
  gridImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  dateBadge: {
    position: 'absolute',
    top: theme.spacing.SM,
    right: theme.spacing.SM,
    backgroundColor: theme.colors.BROWN,
    paddingVertical: theme.spacing.XXS,
    paddingHorizontal: theme.spacing.XS,
    borderRadius: theme.borderRadius.sm,
  },
  dateText: {
    fontSize: theme.fontSize.TINY,
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
  titleOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(180,147,204,0.85)',
    padding: theme.spacing.SM,
  },
  gridTitle: {
    fontSize: theme.fontSize.CAPTION,
    fontWeight: '600',
    color: theme.colors.WHITE,
    lineHeight: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.XL,
    marginTop: theme.spacing.XL * 2,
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
  toast: {
    position: 'absolute',
    bottom: theme.spacing.LG,
    left: PADDING,
    right: PADDING,
    backgroundColor: theme.colors.DARK_BROWN,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.md,
  },
  toastText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.WHITE,
    flex: 1,
  },
  undoButton: {
    paddingVertical: theme.spacing.XS,
    paddingHorizontal: theme.spacing.MD,
    backgroundColor: theme.colors.BROWN,
    borderWidth: 2,
    borderColor: theme.colors.WHITE,
    borderRadius: theme.borderRadius.md,
  },
  undoText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
});
