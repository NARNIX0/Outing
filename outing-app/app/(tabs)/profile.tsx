import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
  ImageBackground,
  Platform,
  StatusBar,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useEvents } from '../hooks/useEvents';
import { useFriends } from '../hooks/useFriends';
import { theme } from '../styles/theme';
import { getUserInitial, getAvatarColor, formatDate } from '../utils/helpers';
import Button from '../components/common/Button';
import EditProfileModal from '../components/EditProfileModal';
import CreateEventModal from '../components/CreateEventModal';
import * as Storage from '../utils/storage';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut, updateProfile } = useAuth();
  const { allEvents, createEvent, deleteEvent } = useEvents();
  const { friends } = useFriends();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Get user's created events
  const createdEvents = useMemo(() => {
    if (!user) return [];
    return allEvents.filter(e => user.createdEventIds.includes(e.id));
  }, [allEvents, user?.createdEventIds]);

  const handleDeleteEvent = (eventId: string) => {
    Alert.alert(
      'Delete Event',
      'Are you sure you want to delete this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEvent(eventId);
              // Remove from user's createdEventIds
              if (user) {
                await updateProfile({
                  createdEventIds: user.createdEventIds.filter(id => id !== eventId),
                });
              }
            } catch (error) {
              console.error('Error deleting event:', error);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error) {
              console.error('Error logging out:', error);
            }
          },
        },
      ]
    );
  };

  const renderEventItem = ({ item }: { item: any }) => (
    <View style={styles.eventItem}>
      <View style={styles.eventInfo}>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventDate}>{formatDate(item.date)}</Text>
        <Text style={styles.eventAttendees}>
          {item.attendeeIds.length} {item.attendeeIds.length === 1 ? 'attendee' : 'attendees'}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteEvent(item.id)}
        activeOpacity={0.7}
      >
        <Text style={styles.deleteButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No user logged in</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <ImageBackground
      source={require('../../assets/images/gradient-bg.jpg')}
      style={styles.backgroundImage}
      imageStyle={styles.backgroundImageStyle}
    >
      <ExpoStatusBar style="dark" />
      <View style={styles.statusBarBackground} />
      <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Card */}
        <View style={styles.userCard}>
          {user.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
          ) : (
            <View
              style={[
                styles.avatar,
                { backgroundColor: getAvatarColor(user.id) },
              ]}
            >
              <Text style={styles.avatarText}>{getUserInitial(user)}</Text>
            </View>
          )}
          <Text style={styles.userName}>
            {user.name}, {user.age}
          </Text>
          <Text style={styles.userLocation}>{user.location}</Text>
          {user.bio && <Text style={styles.userBio}>{user.bio}</Text>}
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{user.likedEventIds.length}</Text>
            <Text style={styles.statLabel}>Events Liked</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{friends.length}</Text>
            <Text style={styles.statLabel}>Friends</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{user.createdEventIds.length}</Text>
            <Text style={styles.statLabel}>Events Created</Text>
          </View>
        </View>

        {/* Edit Profile Button */}
        <Button
          title="Edit Profile"
          onPress={() => setShowEditModal(true)}
          variant="secondary"
          style={styles.editButton}
        />

        {/* My Events Created */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Events Created</Text>
          {createdEvents.length > 0 ? (
            <FlatList
              data={createdEvents}
              renderItem={renderEventItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyEventsContainer}>
              <Text style={styles.emptyEventsText}>No events created yet</Text>
            </View>
          )}
        </View>

        {/* Create Event Button */}
        <Button
          title="+ Create Event"
          onPress={() => setShowCreateModal(true)}
          variant="primary"
          style={styles.createButton}
        />

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
            <Text style={styles.settingIcon}>🔔</Text>
            <Text style={styles.settingText}>Notifications</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
            <Text style={styles.settingIcon}>🔒</Text>
            <Text style={styles.settingText}>Privacy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
            <Text style={styles.settingIcon}>ℹ️</Text>
            <Text style={styles.settingText}>About</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Text style={styles.settingIcon}>🚪</Text>
            <Text style={[styles.settingText, styles.logoutText]}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modals */}
      <EditProfileModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
      />
      <CreateEventModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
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
  statusBarBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 50,
    backgroundColor: theme.colors.BROWN,
  },
  container: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.LG,
    paddingTop: (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0) + theme.spacing.LG + 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.GRAY,
  },
  userCard: {
    backgroundColor: theme.colors.WHITE,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.LG,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
    alignItems: 'center',
    marginBottom: theme.spacing.LG,
    ...theme.shadows.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.BROWN,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.MD,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: theme.spacing.MD,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
  },
  avatarText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: theme.fontSize.H2,
    fontWeight: 'bold',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XS,
  },
  userLocation: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.GRAY,
    marginBottom: theme.spacing.SM,
  },
  userBio: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
    textAlign: 'center',
    marginTop: theme.spacing.SM,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.LG,
    gap: theme.spacing.SM,
  },
  statBox: {
    flex: 1,
    backgroundColor: theme.colors.WHITE,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.MD,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  statNumber: {
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
    color: theme.colors.PRIMARY_GREEN,
    marginBottom: theme.spacing.XS,
  },
  statLabel: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.DARK_BROWN,
  },
  editButton: {
    marginBottom: theme.spacing.LG,
  },
  section: {
    marginBottom: theme.spacing.LG,
  },
  sectionTitle: {
    fontSize: theme.fontSize.H3,
    fontWeight: '600',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.MD,
  },
  eventItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.WHITE,
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.BROWN,
    marginBottom: theme.spacing.SM,
    ...theme.shadows.sm,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: theme.fontSize.BODY,
    fontWeight: '600',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XXS,
  },
  eventDate: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.GRAY,
    marginBottom: theme.spacing.XXS,
  },
  eventAttendees: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.PRIMARY_GREEN,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.ERROR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.BODY,
    fontWeight: 'bold',
  },
  emptyEventsContainer: {
    padding: theme.spacing.LG,
    alignItems: 'center',
  },
  emptyEventsText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.GRAY,
  },
  createButton: {
    marginBottom: theme.spacing.LG,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.WHITE,
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.BROWN,
    marginBottom: theme.spacing.SM,
    ...theme.shadows.sm,
  },
  settingIcon: {
    fontSize: theme.fontSize.BODY,
    marginRight: theme.spacing.MD,
  },
  settingText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
  },
  logoutText: {
    color: theme.colors.ERROR,
    fontWeight: '600',
  },
});
