import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User } from '../types';
import { theme } from '../styles/theme';
import { getUserInitial, getAvatarColor } from '../utils/helpers';
import Button from './common/Button';
import { useFriends } from '../hooks/useFriends';

interface AddFriendModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function AddFriendModal({ visible, onClose }: AddFriendModalProps) {
  const { potentialFriends, addFriend } = useFriends();

  const handleAddFriend = async (friendId: string) => {
    try {
      await addFriend(friendId);
      onClose();
    } catch (error) {
      console.error('Error adding friend:', error);
    }
  };

  const renderUserItem = ({ item }: { item: User }) => (
    <View style={styles.userItem}>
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
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        {item.bio && (
          <Text style={styles.userBio} numberOfLines={1}>
            {item.bio}
          </Text>
        )}
      </View>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => handleAddFriend(item.id)}
        activeOpacity={0.7}
      >
        <Text style={styles.addButtonText}>Add</Text>
      </TouchableOpacity>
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
          <Text style={styles.title}>Add Friend</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Users List */}
        {potentialFriends.length > 0 ? (
          <FlatList
            data={potentialFriends}
            renderItem={renderUserItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No more users to add</Text>
            <Text style={styles.emptySubtext}>
              You're already friends with everyone!
            </Text>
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
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.WHITE,
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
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
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: theme.fontSize.BODY,
    fontWeight: '600',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XXS,
  },
  userBio: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.GRAY,
  },
  addButton: {
    paddingVertical: theme.spacing.SM,
    paddingHorizontal: theme.spacing.LG,
    backgroundColor: theme.colors.PRIMARY_GREEN,
    borderRadius: theme.borderRadius.md,
    minWidth: 60,
    alignItems: 'center',
  },
  addButtonText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.BODY,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.XL,
  },
  emptyText: {
    fontSize: theme.fontSize.H2,
    fontWeight: 'bold',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.SM,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.GRAY,
    textAlign: 'center',
  },
});

