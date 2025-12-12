import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { theme } from '../../styles/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps) {
  const getBackgroundColor = () => {
    if (disabled) return theme.colors.GRAY;
    switch (variant) {
      case 'primary':
        return theme.colors.PRIMARY_GREEN;
      case 'secondary':
        return theme.colors.CREAM;
      case 'outline':
        return 'transparent';
      case 'danger':
        return theme.colors.ERROR;
      default:
        return theme.colors.PRIMARY_GREEN;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.colors.WHITE;
    switch (variant) {
      case 'primary':
      case 'danger':
        return theme.colors.WHITE;
      case 'secondary':
      case 'outline':
        return theme.colors.BROWN;
      default:
        return theme.colors.WHITE;
    }
  };

  const getBorderColor = () => {
    if (disabled) return theme.colors.GRAY;
    if (variant === 'outline' || variant === 'secondary') {
      return theme.colors.BROWN;
    }
    return 'transparent';
  };

  const getPadding = () => {
    switch (size) {
      case 'sm':
        return theme.spacing.XS;
      case 'md':
        return theme.spacing.SM;
      case 'lg':
        return theme.spacing.MD;
      default:
        return theme.spacing.SM;
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'sm':
        return theme.fontSize.TINY;
      case 'md':
        return theme.fontSize.CAPTION;
      case 'lg':
        return theme.fontSize.BODY;
      default:
        return theme.fontSize.CAPTION;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: variant === 'outline' || variant === 'secondary' ? 1 : 0,
          paddingVertical: getPadding(),
          paddingHorizontal: theme.spacing.MD,
          opacity: disabled || loading ? 0.5 : 1,
          width: fullWidth ? '100%' : 'auto',
        },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <Text style={[styles.text, { color: getTextColor(), fontSize: getFontSize() }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    //gap: 15,
  },
  text: {
    fontWeight: '600',
  },
});
