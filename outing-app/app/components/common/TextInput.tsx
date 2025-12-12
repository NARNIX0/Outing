import React, { useState } from 'react';
import { TextInput as RNTextInput, StyleSheet, View, Text, TextInputProps } from 'react-native';
import { theme } from '../../styles/theme';

interface CustomTextInputProps extends TextInputProps {
  label?: string;
  error?: string | null;
  containerStyle?: object;
}

export default function TextInput({
  label,
  error,
  containerStyle,
  style,
  ...props
}: CustomTextInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <RNTextInput
        style={[
          styles.input,
          isFocused && styles.inputFocused,
          error && styles.inputError,
          style,
        ]}
        placeholderTextColor={theme.colors.GRAY}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.MD,
  },
  label: {
    fontSize: theme.fontSize.CAPTION,
    fontWeight: '500',
    color: theme.colors.DARK_BROWN,
    marginBottom: theme.spacing.XS,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.BROWN,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.SM,
    paddingHorizontal: theme.spacing.MD,
    fontSize: theme.fontSize.BODY,
    color: theme.colors.DARK_BROWN,
    backgroundColor: theme.colors.WHITE,
    minHeight: 48,
  },
  inputFocused: {
    borderColor: theme.colors.PRIMARY_GREEN,
    borderWidth: 2,
  },
  inputError: {
    borderColor: theme.colors.ERROR,
    borderWidth: 2,
  },
  errorText: {
    fontSize: theme.fontSize.TINY,
    color: theme.colors.ERROR,
    marginTop: theme.spacing.XXS,
  },
});
