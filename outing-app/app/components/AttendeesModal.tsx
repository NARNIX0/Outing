import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Event } from '../types';
import { theme } from '../styles/theme';
import { getUserInitial, getAvatarColor } from '../utils/helpers';
import { useFriends } from '../hooks/useFriends';
import { useAuth } from '../hooks/useAuth';

interface AttendeesModalProps {
  event: Event | null;
  visible: boolean;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_WIDTH = (SCREEN_WIDTH - theme.spacing.LG * 2 - theme.spacing.MD * 2) / 3;

export default function AttendeesModal({
  event,
  visible,
  onClose,
}: AttendeesModalProps) {
  const { allUsers, addFriend } = useFriends();
  const { user } = useAuth();

  if (!event) return null;

  const attendees = event.attendeeIds
    .map(id => allUsers.find(u => u.id === id))
    .filter(Boolean);

  const handleAddFriend = async (friendId: string) => {
    try {
      await addFriend(friendId);
    } catch (error) {
      console.error('Error adding friend:', error);
    }
  };

  const renderAttendee = ({ item }: { item: any }) => {
    if (!item) return null;
    const isFriend = user?.friendIds.includes(item.id) || false;
    const isCurrentUser = user?.id === item.id;

    return (
      <View style={styles.attendeeItem}>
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
        <Text style={styles.attendeeName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.attendeeStatus}>Going</Text>
        {!isCurrentUser && !isFriend && (
          <TouchableOpacity
            style={styles.addFriendButton}
            onPress={() => handleAddFriend(item.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.addFriendText}>Add Friend</Text>
          </TouchableOpacity>
        )}
      </View>
    );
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
          <Text style={styles.title}>
            Event Attendees ({attendees.length} going)
          </Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Attendees Grid */}
        {attendees.length > 0 ? (
          <FlatList
            data={attendees}
            renderItem={renderAttendee}
            keyExtractor={(item) => item.id}
            numColumns={3}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={styles.row}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No attendees yet</Text>
          </View>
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
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.CREAM,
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
  row: {
    justifyContent: 'space-between',
    marginBottom: theme.spacing.MD,
  },
  attendeeItem: {
    width: ITEM_WIDTH,
    alignItems: 'center',
    backgroundColor: theme.colors.WHITE,
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.BROWN,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.SM,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: theme.spacing.SM,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
  },
  avatarText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.H3,
    fontWeight: '600',
  },
  attendeeName: {
    fontSize: theme.fontSize.CAPTION,
    fontWeight: '600',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XXS,
    textAlign: 'center',
  },
  attendeeStatus: {
    fontSize: theme.fontSize.TINY,
    color: theme.colors.PRIMARY_GREEN,
    marginBottom: theme.spacing.XS,
  },
  addFriendButton: {
    paddingVertical: theme.spacing.XXS,
    paddingHorizontal: theme.spacing.XS,
    backgroundColor: theme.colors.PRIMARY_GREEN,
    borderRadius: theme.borderRadius.sm,
    marginTop: theme.spacing.XXS,
  },
  addFriendText: {
    fontSize: theme.fontSize.TINY,
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.XL,
  },
  emptyText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.GRAY,
  },
});
