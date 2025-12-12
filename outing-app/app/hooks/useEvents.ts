import { useContext, useMemo } from 'react';
import { AppContext } from '../context/AppContext';
import { Event } from '../types';

export function useEvents() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useEvents must be used within AppProvider');
  }

  const likedEvents = useMemo(() => {
    if (!context.currentUser) return [];
    return context.allEvents.filter(e => context.currentUser!.likedEventIds.includes(e.id));
  }, [context.allEvents, context.currentUser]);

  const eventsByCategory = (category: string): Event[] => {
    if (category === 'All') return context.allEvents;
    return context.allEvents.filter(e => e.category === category);
  };

  const getEventById = (id: string): Event | null => {
    return context.allEvents.find(e => e.id === id) || null;
  };

  return {
    allEvents: context.allEvents,
    likedEvents,
    eventsByCategory,
    getEventById,
    likeEvent: context.likeEvent,
    unlikeEvent: context.unlikeEvent,
    createEvent: context.createEvent,
    deleteEvent: context.deleteEvent,
    isLoading: context.isLoading,
    error: context.error,
  };
}
