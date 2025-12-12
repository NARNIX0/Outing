import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../hooks/useAuth';
import { theme } from '../styles/theme';
import { validateAge, getUserInitial, getAvatarColor } from '../utils/helpers';
import { CATEGORIES, EVENT_SIZES, PERSONALITY_TYPES } from '../utils/constants';
import TextInput from './common/TextInput';
import Button from './common/Button';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

const INTEREST_OPTIONS = CATEGORIES.filter(c => c !== 'All');

export default function EditProfileModal({ visible, onClose }: EditProfileModalProps) {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [personalityType, setPersonalityType] = useState<'introvert' | 'extrovert'>('introvert');
  const [eventSizePreference, setEventSizePreference] = useState<'small' | 'medium' | 'large' | 'any'>('any');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Initialize form with user data
  useEffect(() => {
    if (user && visible) {
      setName(user.name);
      setAge(user.age.toString());
      setLocation(user.location);
      setBio(user.bio || '');
      setInterests(user.interests || []);
      setPersonalityType(user.personalityType);
      setEventSizePreference(user.eventSizePreference);
      setAvatarUri(user.avatar || null);
      setErrors({});
    }
  }, [user, visible]);

  const toggleInterest = (interest: string) => {
    setInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handlePickImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions to upload images.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleRemoveImage = () => {
    setAvatarUri(null);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!name || name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    const ageNum = parseInt(age, 10);
    if (!age || isNaN(ageNum) || !validateAge(ageNum)) {
      newErrors.age = 'Age must be between 18 and 120';
    }

    if (!location || location.trim().length < 2) {
      newErrors.location = 'Location is required';
    }

    if (bio && bio.length > 100) {
      newErrors.bio = 'Bio must be 100 characters or less';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await updateProfile({
        name: name.trim(),
        age: parseInt(age, 10),
        location: location.trim(),
        bio: bio.trim(),
        interests,
        personalityType,
        eventSizePreference,
        avatar: avatarUri || undefined,
      });
      onClose();
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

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
          <Text style={styles.title}>Edit Profile</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Picture */}
          <View style={styles.avatarSection}>
            <Text style={styles.sectionLabel}>Profile Picture</Text>
            <View style={styles.avatarContainer}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
              ) : (
                <View
                  style={[
                    styles.avatarPlaceholder,
                    { backgroundColor: user ? getAvatarColor(user.id) : theme.colors.BROWN },
                  ]}
                >
                  <Text style={styles.avatarPlaceholderText}>
                    {user ? getUserInitial(user) : '?'}
                  </Text>
                </View>
              )}
              <View style={styles.avatarActions}>
                <Button
                  title={avatarUri ? 'Change Photo' : 'Upload Photo'}
                  onPress={handlePickImage}
                  variant="secondary"
                  size="sm"
                  style={styles.avatarButton}
                />
                {avatarUri && (
                  <Button
                    title="Remove"
                    onPress={handleRemoveImage}
                    variant="outline"
                    size="sm"
                    style={styles.avatarButton}
                  />
                )}
              </View>
            </View>
          </View>

          {/* Name */}
          <TextInput
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            error={errors.name}
            autoCapitalize="words"
          />

          {/* Age */}
          <TextInput
            label="Age"
            value={age}
            onChangeText={setAge}
            placeholder="Enter your age"
            keyboardType="numeric"
            error={errors.age}
          />

          {/* Location */}
          <TextInput
            label="Location"
            value={location}
            onChangeText={setLocation}
            placeholder="e.g., London"
            error={errors.location}
            autoCapitalize="words"
          />

          {/* Bio */}
          <TextInput
            label="Bio (optional, max 100 chars)"
            value={bio}
            onChangeText={setBio}
            placeholder="Tell us about yourself"
            multiline
            numberOfLines={3}
            maxLength={100}
            error={errors.bio}
          />

          {/* Interests */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Interests (optional)</Text>
            <View style={styles.checkboxContainer}>
              {INTEREST_OPTIONS.map(interest => (
                <TouchableOpacity
                  key={interest}
                  style={[
                    styles.checkbox,
                    interests.includes(interest) && styles.checkboxSelected,
                  ]}
                  onPress={() => toggleInterest(interest)}
                >
                  <Text
                    style={[
                      styles.checkboxText,
                      interests.includes(interest) && styles.checkboxTextSelected,
                    ]}
                  >
                    {interest}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Personality Type */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Personality Type</Text>
            <View style={styles.radioContainer}>
              {PERSONALITY_TYPES.map(type => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.radio,
                    personalityType === type && styles.radioSelected,
                  ]}
                  onPress={() => setPersonalityType(type)}
                >
                  <Text
                    style={[
                      styles.radioText,
                      personalityType === type && styles.radioTextSelected,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Event Size Preference */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Event Size Preference</Text>
            <View style={styles.radioContainer}>
              {EVENT_SIZES.map(size => (
                <TouchableOpacity
                  key={size}
                  style={[
                    styles.radio,
                    eventSizePreference === size && styles.radioSelected,
                  ]}
                  onPress={() => setEventSizePreference(size)}
                >
                  <Text
                    style={[
                      styles.radioText,
                      eventSizePreference === size && styles.radioTextSelected,
                    ]}
                  >
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Error Display */}
          {Object.keys(errors).length > 0 && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>
                Please fix the errors above before submitting
              </Text>
            </View>
          )}

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <Button
              title="Save Changes"
              onPress={handleSubmit}
              loading={loading}
              variant="primary"
              style={styles.submitButton}
            />
            <Button
              title="Cancel"
              onPress={onClose}
              variant="secondary"
              style={styles.cancelButton}
            />
          </View>
        </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.LG,
  },
  section: {
    marginBottom: theme.spacing.LG,
  },
  sectionLabel: {
    fontSize: theme.fontSize.CAPTION,
    fontWeight: '500',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.SM,
  },
  checkboxContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.SM,
  },
  checkbox: {
    paddingVertical: theme.spacing.SM,
    paddingHorizontal: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.WHITE,
    borderWidth: 1,
    borderColor: theme.colors.GRAY,
  },
  checkboxSelected: {
    backgroundColor: theme.colors.PRIMARY_GREEN,
    borderColor: theme.colors.PRIMARY_GREEN,
  },
  checkboxText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
  },
  checkboxTextSelected: {
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
  radioContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.SM,
  },
  radio: {
    paddingVertical: theme.spacing.SM,
    paddingHorizontal: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.WHITE,
    borderWidth: 1,
    borderColor: theme.colors.GRAY,
    minWidth: 100,
    alignItems: 'center',
  },
  radioSelected: {
    backgroundColor: theme.colors.PRIMARY_GREEN,
    borderColor: theme.colors.PRIMARY_GREEN,
  },
  radioText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
  },
  radioTextSelected: {
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: theme.colors.WHITE,
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.MD,
  },
  errorText: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.ERROR,
    textAlign: 'center',
  },
  buttonContainer: {
    gap: theme.spacing.SM,
    marginTop: theme.spacing.MD,
  },
  submitButton: {
    width: '100%',
  },
  cancelButton: {
    width: '100%',
  },
  avatarSection: {
    marginBottom: theme.spacing.LG,
    alignItems: 'center',
  },
  avatarContainer: {
    alignItems: 'center',
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: theme.spacing.MD,
    borderWidth: 3,
    borderColor: theme.colors.BROWN,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.MD,
    borderWidth: 3,
    borderColor: theme.colors.BROWN,
  },
  avatarPlaceholderText: {
    color: theme.colors.WHITE,
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
  },
  avatarActions: {
    flexDirection: 'row',
    gap: theme.spacing.SM,
    width: '100%',
  },
  avatarButton: {
    flex: 1,
  },
});
