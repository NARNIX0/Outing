import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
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
import { useFriends } from '../hooks/useFriends';
import { useEvents } from '../hooks/useEvents';
import { useAuth } from '../hooks/useAuth';
import { User } from '../types';
import { theme } from '../styles/theme';
import { getUserInitial, getAvatarColor } from '../utils/helpers';
import Button from '../components/common/Button';
import AddFriendModal from '../components/AddFriendModal';

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const { friends, removeFriend } = useFriends();
  const { allEvents, likedEvents } = useEvents();
  const { user } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);

  // Get friend activity (last liked event or mutual events count)
  const getFriendActivity = (friend: User): string => {
    const friendLikedEvents = allEvents.filter(e => friend.likedEventIds.includes(e.id));
    const mutualEvents = friendLikedEvents.filter(e => 
      user?.likedEventIds.includes(e.id)
    );

    if (friendLikedEvents.length > 0) {
      const lastEvent = friendLikedEvents[friendLikedEvents.length - 1];
      if (mutualEvents.length > 0) {
        return `Going to "${lastEvent.title}" (${mutualEvents.length} mutual)`;
      }
      return `Going to "${lastEvent.title}"`;
    }
    return 'No events yet';
  };

  const handleRemoveFriend = (friend: User) => {
    Alert.alert(
      'Remove Friend',
      `Remove ${friend.name} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeFriend(friend.id);
            } catch (error) {
              console.error('Error removing friend:', error);
            }
          },
        },
      ]
    );
  };

  const handleFriendTap = (friend: User) => {
    // Optional: Navigate to friend profile (read-only)
    // For MVP, we'll just show an alert with friend info
    Alert.alert(
      friend.name,
      `Location: ${friend.location}\nBio: ${friend.bio || 'No bio'}\nLiked Events: ${friend.likedEventIds.length}`,
      [{ text: 'OK' }]
    );
  };

  const renderFriendItem = ({ item }: { item: User }) => {
    const activity = getFriendActivity(item);
    
    return (
      <TouchableOpacity
        style={styles.friendItem}
        onPress={() => handleFriendTap(item)}
        activeOpacity={0.7}
      >
        {item.avatar ? (
          <Image source={{ uri: item.avatar }} style={styles.avatarImage} />
        ) : (
          <View
            style={[
              styles.avatar,
              { backgroundColor: getAvatarColor(item.id) },
            ]}
          >
            <Text style={styles.avatarText}>{getUserInitial(item)}</Text>
          </View>
        )}
        <View style={styles.friendInfo}>
          <Text style={styles.friendName}>{item.name}</Text>
          <Text style={styles.friendActivity} numberOfLines={1}>
            {activity}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveFriend(item)}
          activeOpacity={0.7}
        >
          <Text style={styles.removeButtonText}>Remove</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No friends yet</Text>
      <Text style={styles.emptySubtitle}>
        Add a friend to see their activity!
      </Text>
      <Button
        title="+ Add Friend"
        onPress={() => setShowAddModal(true)}
        variant="primary"
        style={styles.addButton}
      />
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
        <Text style={styles.headerTitle}>Friends</Text>
        {friends.length > 0 && (
          <TouchableOpacity
            style={styles.addFriendButton}
            onPress={() => setShowAddModal(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.addFriendButtonText}>+ Add Friend</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Friends List */}
      {friends.length > 0 ? (
        <FlatList
          data={friends}
          renderItem={renderFriendItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        renderEmptyState()
      )}

      {/* Add Friend Modal */}
      <AddFriendModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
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
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.BROWN,
  },
  headerTitle: {
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
    color: theme.colors.DARK_BROWN,
  },
  addFriendButton: {
    paddingVertical: theme.spacing.SM,
    paddingHorizontal: theme.spacing.MD,
    backgroundColor: theme.colors.PRIMARY_GREEN,
    borderRadius: theme.borderRadius.md,
  },
  addFriendButtonText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.BODY,
    fontWeight: '600',
  },
  listContent: {
    padding: theme.spacing.LG,
  },
  friendItem: {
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
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.BROWN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.MD,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: theme.spacing.MD,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
  },
  avatarText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.H3,
    fontWeight: '600',
  },
  friendInfo: {
    flex: 1,
  },
  friendName: {
    fontSize: theme.fontSize.BODY,
    fontWeight: '600',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XXS,
  },
  friendActivity: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.GRAY,
  },
  removeButton: {
    paddingVertical: theme.spacing.XS,
    paddingHorizontal: theme.spacing.MD,
  },
  removeButtonText: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.ERROR,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  addButton: {
    marginTop: theme.spacing.MD,
  },
});
