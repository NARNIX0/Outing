import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
  Alert,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../hooks/useAuth';
import { validateEmail, validatePassword, validateAge } from '../utils/helpers';
import Button from '../components/common/Button';
import TextInput from '../components/common/TextInput';
import { theme } from '../styles/theme';

export default function OnboardingScreen() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const { signUp, signIn, error: authError } = useAuth();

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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!email || !validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else {
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.valid) {
        newErrors.password = passwordValidation.errors[0];
      }
    }

    if (isSignUp) {
      if (!name || name.trim().length < 2) {
        newErrors.name = 'Name must be at least 2 characters';
      }

      if (!age || !validateAge(Number(age))) {
        newErrors.age = 'Age must be between 18 and 120';
      }

      if (!location || location.trim().length < 2) {
        newErrors.location = 'Location is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      if (isSignUp) {
        await signUp(email, password, name.trim(), Number(age), location.trim(), avatarUri || undefined);
      } else {
        await signIn(email, password);
      }
      // Navigation will be handled by RootNavigator when user state changes
    } catch (error) {
      console.error('Auth error:', error);
      // Error is handled by context
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>Outing</Text>
            <Text style={styles.subtitle}>
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </Text>
          </View>

          <View style={styles.form}>
            {isSignUp && (
              <>
                {/* Profile Picture */}
                <View style={styles.avatarSection}>
                  <Text style={styles.avatarLabel}>Profile Picture (optional)</Text>
                  <View style={styles.avatarContainer}>
                    {avatarUri ? (
                      <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                    ) : (
                      <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarPlaceholderText}>📷</Text>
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
                          onPress={() => setAvatarUri(null)}
                          variant="outline"
                          size="sm"
                          style={styles.avatarButton}
                        />
                      )}
                    </View>
                  </View>
                </View>

                <TextInput
                  label="Name"
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  error={errors.name}
                  autoCapitalize="words"
                />
                <TextInput
                  label="Age"
                  value={age}
                  onChangeText={setAge}
                  placeholder="Enter your age"
                  keyboardType="numeric"
                  error={errors.age}
                />
                <TextInput
                  label="Location"
                  value={location}
                  onChangeText={setLocation}
                  placeholder="e.g., London"
                  error={errors.location}
                  autoCapitalize="words"
                />
              </>
            )}

            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry
              error={errors.password}
            />

            {authError && (
              <Text style={styles.errorText}>{authError}</Text>
            )}

            <Button
              title={isSignUp ? 'Sign Up' : 'Sign In'}
              onPress={handleSubmit}
              loading={loading}
              style={styles.submitButton}
            />

            <TouchableOpacity
              onPress={() => {
                setIsSignUp(!isSignUp);
                setErrors({});
                setEmail('');
                setPassword('');
                setName('');
                setAge('');
                setLocation('');
                setAvatarUri(null);
              }}
              style={styles.toggleButton}
            >
              <Text style={styles.toggleText}>
                {isSignUp
                  ? 'Already have an account? Sign In'
                  : "Don't have an account? Sign Up"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.LG,
  },
  header: {
    alignItems: 'center',
    marginTop: theme.spacing.XL,
    marginBottom: theme.spacing.XL,
  },
  title: {
    fontSize: theme.fontSize.H1,
    fontWeight: 'bold',
    color: theme.colors.PRIMARY_GREEN,
    marginBottom: theme.spacing.SM,
  },
  subtitle: {
    fontSize: theme.fontSize.H3,
    color: theme.colors.DARK_BROWN,
  },
  form: {
    flex: 1,
    justifyContent: 'center',
  },
  submitButton: {
    marginTop: theme.spacing.MD,
  },
  toggleButton: {
    marginTop: theme.spacing.LG,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: theme.fontSize.BODY,
    color: theme.colors.PRIMARY_GREEN,
    fontWeight: '500',
  },
  errorText: {
    fontSize: theme.fontSize.CAPTION,
    color: theme.colors.ERROR,
    marginTop: theme.spacing.XS,
    textAlign: 'center',
  },
  avatarSection: {
    marginBottom: theme.spacing.LG,
    alignItems: 'center',
  },
  avatarLabel: {
    fontSize: theme.fontSize.CAPTION,
    fontWeight: '500',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.SM,
  },
  avatarContainer: {
    alignItems: 'center',
    width: '100%',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: theme.spacing.SM,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.CREAM,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.SM,
    borderWidth: 2,
    borderColor: theme.colors.BROWN,
  },
  avatarPlaceholderText: {
    fontSize: 40,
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
