import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../hooks/useAuth';
import { useEvents } from '../hooks/useEvents';
import { theme } from '../styles/theme';
import { CATEGORIES } from '../utils/constants';
import TextInput from './common/TextInput';
import Button from './common/Button';
import { formatDate } from '../utils/helpers';

interface CreateEventModalProps {
  visible: boolean;
  onClose: () => void;
}

const EVENT_CATEGORIES = CATEGORIES.filter(c => c !== 'All');

export default function CreateEventModal({ visible, onClose }: CreateEventModalProps) {
  const { user } = useAuth();
  const { createEvent } = useEvents();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Title validation
    if (!title || title.trim().length === 0) {
      newErrors.title = 'Event title is required';
    } else if (title.length > 60) {
      newErrors.title = 'Title must be 60 characters or less';
    }

    // Category validation
    if (!category) {
      newErrors.category = 'Please select a category';
    }

    // Date validation
    const dateTime = new Date(selectedDate);
    dateTime.setHours(selectedTime.getHours());
    dateTime.setMinutes(selectedTime.getMinutes());
    if (dateTime.getTime() < Date.now()) {
      newErrors.date = 'Date and time must be in the future';
    }

    // Location validation
    if (!location || location.trim().length === 0) {
      newErrors.location = 'Location is required';
    }

    // Price validation
    if (!price || price.trim().length === 0) {
      newErrors.price = 'Price is required (e.g., "Free", "$10")';
    }

    // Description validation
    if (description && description.length > 500) {
      newErrors.description = 'Description must be 500 characters or less';
    }

    // Image validation - either uploaded image or URL
    if (!imageUri && imageUrl && imageUrl.trim().length > 0) {
      const urlRegex = /^https?:\/\/.+/;
      if (!urlRegex.test(imageUrl)) {
        newErrors.imageUrl = 'Image URL must be a valid HTTP(S) URL';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !user) {
      return;
    }

    setLoading(true);
    try {
      // Combine date and time
      const dateTime = new Date(selectedDate);
      dateTime.setHours(selectedTime.getHours());
      dateTime.setMinutes(selectedTime.getMinutes());
      const timestamp = dateTime.getTime();
      
      // Format time as HH:MM
      const timeString = `${selectedTime.getHours().toString().padStart(2, '0')}:${selectedTime.getMinutes().toString().padStart(2, '0')}`;
      
      // Use uploaded image URI if available, otherwise use URL
      const finalImage = imageUri || (imageUrl.trim() || undefined);

      await createEvent({
        title: title.trim(),
        category,
        date: timestamp,
        time: timeString,
        location: location.trim(),
        price: price.trim(),
        description: description.trim() || '',
        image: finalImage,
        organizerId: user.id,
        attendeeIds: [user.id],
      });

      // Reset form
      setTitle('');
      setCategory('');
      setSelectedDate(new Date());
      setSelectedTime(new Date());
      setLocation('');
      setPrice('');
      setDescription('');
      setImageUri(null);
      setImageUrl('');
      setErrors({});

      Alert.alert('Success', 'Event created! ✓');
      onClose();
    } catch (error) {
      console.error('Error creating event:', error);
      Alert.alert('Error', 'Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form
    setTitle('');
    setCategory('');
    setSelectedDate(new Date());
    setSelectedTime(new Date());
    setLocation('');
    setPrice('');
    setDescription('');
    setImageUri(null);
    setImageUrl('');
    setErrors({});
    onClose();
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
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
        setImageUrl(''); // Clear URL if image is uploaded
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleRemoveImage = () => {
    setImageUri(null);
    setImageUrl('');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={handleCancel}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Create Event</Text>
          <TouchableOpacity style={styles.closeButton} onPress={handleCancel}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Event Title */}
          <TextInput
            label="Event Title *"
            value={title}
            onChangeText={setTitle}
            placeholder="Enter event title"
            error={errors.title}
            maxLength={60}
            autoCapitalize="words"
          />

          {/* Category */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Category *</Text>
            {showCategoryPicker ? (
              <View style={styles.pickerContainer}>
                {EVENT_CATEGORIES.map(cat => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.pickerOption,
                      category === cat && styles.pickerOptionSelected,
                    ]}
                    onPress={() => {
                      setCategory(cat);
                      setShowCategoryPicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.pickerOptionText,
                        category === cat && styles.pickerOptionTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.pickerButton, errors.category && styles.inputError]}
                onPress={() => setShowCategoryPicker(true)}
              >
                <Text style={[styles.pickerButtonText, !category && styles.placeholder]}>
                  {category || 'Select category'}
                </Text>
              </TouchableOpacity>
            )}
            {errors.category && (
              <Text style={styles.errorText}>{errors.category}</Text>
            )}
          </View>

          {/* Date */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Date *</Text>
            <TouchableOpacity
              style={[styles.pickerButton, errors.date && styles.inputError]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.pickerButtonText}>
                {formatDate(selectedDate.getTime())}
              </Text>
            </TouchableOpacity>
            {errors.date && (
              <Text style={styles.errorText}>{errors.date}</Text>
            )}
            {showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, date) => {
                  if (Platform.OS === 'android') {
                    setShowDatePicker(false);
                  }
                  if (date && event.type !== 'dismissed') {
                    setSelectedDate(date);
                  }
                  if (Platform.OS === 'ios') {
                    setShowDatePicker(false);
                  }
                }}
                minimumDate={new Date()}
              />
            )}
          </View>

          {/* Time */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Time *</Text>
            <TouchableOpacity
              style={[styles.pickerButton, errors.time && styles.inputError]}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.pickerButtonText}>
                {`${selectedTime.getHours().toString().padStart(2, '0')}:${selectedTime.getMinutes().toString().padStart(2, '0')}`}
              </Text>
            </TouchableOpacity>
            {errors.time && (
              <Text style={styles.errorText}>{errors.time}</Text>
            )}
            {showTimePicker && (
              <DateTimePicker
                value={selectedTime}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, time) => {
                  if (Platform.OS === 'android') {
                    setShowTimePicker(false);
                  }
                  if (time && event.type !== 'dismissed') {
                    setSelectedTime(time);
                  }
                  if (Platform.OS === 'ios') {
                    setShowTimePicker(false);
                  }
                }}
                is24Hour={true}
              />
            )}
          </View>

          {/* Location */}
          <TextInput
            label="Location *"
            value={location}
            onChangeText={setLocation}
            placeholder="e.g., Shoreditch, London"
            error={errors.location}
            autoCapitalize="words"
          />

          {/* Price */}
          <TextInput
            label="Price *"
            value={price}
            onChangeText={setPrice}
            placeholder="e.g., Free, $10, £25"
            error={errors.price}
          />

          {/* Description */}
          <TextInput
            label="Description (optional, max 500 chars)"
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your event"
            multiline
            numberOfLines={4}
            maxLength={500}
            error={errors.description}
          />

          {/* Image Upload */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Event Image (optional)</Text>
            {imageUri ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
                <View style={styles.imageActions}>
                  <Button
                    title="Change Image"
                    onPress={handlePickImage}
                    variant="secondary"
                    size="sm"
                    style={styles.imageButton}
                  />
                  <Button
                    title="Remove"
                    onPress={handleRemoveImage}
                    variant="outline"
                    size="sm"
                    style={styles.imageButton}
                  />
                </View>
              </View>
            ) : (
              <>
                <Button
                  title="📷 Upload Image"
                  onPress={handlePickImage}
                  variant="secondary"
                  style={styles.uploadButton}
                />
                <Text style={styles.orText}>or</Text>
                <TextInput
                  value={imageUrl}
                  onChangeText={setImageUrl}
                  placeholder="Enter image URL"
                  error={errors.imageUrl}
                  keyboardType="url"
                  autoCapitalize="none"
                />
              </>
            )}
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
              title="Create Event"
              onPress={handleSubmit}
              loading={loading}
              variant="primary"
              style={styles.submitButton}
            />
            <Button
              title="Cancel"
              onPress={handleCancel}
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
  inputContainer: {
    marginBottom: theme.spacing.MD,
  },
  label: {
    fontSize: theme.fontSize.CAPTION,
    fontWeight: '500',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XS,
  },
  pickerButton: {
    borderWidth: 1,
    borderColor: theme.colors.GRAY,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.SM,
    paddingHorizontal: theme.spacing.MD,
    backgroundColor: theme.colors.WHITE,
    minHeight: 48,
    justifyContent: 'center',
  },
  pickerButtonText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
  },
  placeholder: {
    color: theme.colors.GRAY,
  },
  pickerContainer: {
    backgroundColor: theme.colors.WHITE,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.GRAY,
    overflow: 'hidden',
  },
  pickerOption: {
    paddingVertical: theme.spacing.MD,
    paddingHorizontal: theme.spacing.LG,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.CREAM,
  },
  pickerOptionSelected: {
    backgroundColor: theme.colors.PRIMARY_GREEN,
  },
  pickerOptionText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
  },
  pickerOptionTextSelected: {
    color: theme.colors.WHITE,
    fontWeight: '600',
  },
  inputError: {
    borderColor: theme.colors.ERROR,
  },
  errorText: {
    fontSize: theme.fontSize.TINY,
    color: theme.colors.ERROR,
    marginTop: theme.spacing.XXS,
  },
  errorContainer: {
    backgroundColor: theme.colors.WHITE,
    padding: theme.spacing.MD,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.MD,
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
  imageContainer: {
    marginBottom: theme.spacing.MD,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.SM,
    backgroundColor: theme.colors.CREAM,
  },
  imageActions: {
    flexDirection: 'row',
    gap: theme.spacing.SM,
  },
  imageButton: {
    flex: 1,
  },
  uploadButton: {
    width: '100%',
    marginBottom: theme.spacing.SM,
  },
  orText: {
    textAlign: 'center',
    color: theme.colors.GRAY,
    fontSize: theme.fontSize.CAPTION,
    marginVertical: theme.spacing.SM,
  },
});
