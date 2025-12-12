import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Dimensions } from 'react-native';
import { Event } from '../types';
import { useSwipe } from '../hooks/useSwipe';
import EventCard from './EventCard';
import { theme } from '../styles/theme';

interface EventCardSwipeableProps {
  event: Event;
  onLike: (eventId: string) => void;
  onDislike: () => void;
  onTap: (event: Event) => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - theme.spacing.LG * 2;
const CARD_HEIGHT = 450;

export default function EventCardSwipeable({
  event,
  onLike,
  onDislike,
  onTap,
}: EventCardSwipeableProps) {
  // Use ref to always access the latest event value
  const eventRef = useRef(event);
  
  // Update ref when event changes
  useEffect(() => {
    eventRef.current = event;
  }, [event]);

  // Use refs to store latest callbacks to avoid closure issues
  const onLikeRef = useRef(onLike);
  const onDislikeRef = useRef(onDislike);
  const onTapRef = useRef(onTap);
  
  useEffect(() => {
    onLikeRef.current = onLike;
    onDislikeRef.current = onDislike;
    onTapRef.current = onTap;
  }, [onLike, onDislike, onTap]);

  const { pan, scale, rotate, panResponder, resetAnimation } = useSwipe({
    onSwipeRight: () => {
      // Always use the latest event from ref and pass its ID
      onLikeRef.current(eventRef.current.id);
    },
    onSwipeLeft: () => {
      onDislikeRef.current();
    },
    onTap: () => {
      // Always use the latest event from ref
      onTapRef.current(eventRef.current);
    },
    threshold: 150,
    velocityThreshold: 0.3,
  });

  // Reset animation when event changes
  useEffect(() => {
    resetAnimation();
  }, [event.id, resetAnimation]);

  const rotateInterpolate = rotate.interpolate({
    inputRange: [-200, 0, 200],
    outputRange: ['-15deg', '0deg', '15deg'],
  });

  const opacity = pan.x.interpolate({
    inputRange: [-CARD_WIDTH, 0, CARD_WIDTH],
    outputRange: [0, 1, 0],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { rotate: rotateInterpolate },
            { scale },
          ],
          opacity,
        },
      ]}
      {...panResponder.panHandlers}
    >
      <EventCard event={event} onTap={onTap} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
});
