import React, { createContext, useReducer, useEffect, ReactNode } from 'react';
import { AppContextType, User, Event, Reminder } from '../types';
import { STORAGE_KEYS } from '../utils/constants';
import * as Storage from '../utils/storage';
import initialEventsData from '../data/initialEvents.json';

// Initial state
const initialState = {
  currentUser: null as User | null,
  allEvents: [] as Event[],
  allUsers: [] as User[],
  isLoading: true,
  error: null as string | null,
};

// Reducer
type Action =
  | { type: 'SET_CURRENT_USER'; payload: User | null }
  | { type: 'SET_ALL_EVENTS'; payload: Event[] }
  | { type: 'SET_ALL_USERS'; payload: User[] }
  | { type: 'SET_IS_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_LIKED_EVENT'; payload: string }
  | { type: 'REMOVE_LIKED_EVENT'; payload: string }
  | { type: 'ADD_FRIEND'; payload: string }
  | { type: 'REMOVE_FRIEND'; payload: string }
  | { type: 'CREATE_EVENT'; payload: Event }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'ADD_REMINDER'; payload: Reminder }
  | { type: 'UPDATE_USER'; payload: User };

function appReducer(state: typeof initialState, action: Action) {
  switch (action.type) {
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    case 'SET_ALL_EVENTS':
      return { ...state, allEvents: action.payload };
    case 'SET_ALL_USERS':
      return { ...state, allUsers: action.payload };
    case 'SET_IS_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'ADD_LIKED_EVENT':
      return {
        ...state,
        currentUser: state.currentUser
          ? {
              ...state.currentUser,
              likedEventIds: [...new Set([...state.currentUser.likedEventIds, action.payload])],
            }
          : null,
      };
    case 'REMOVE_LIKED_EVENT':
      return {
        ...state,
        currentUser: state.currentUser
          ? {
              ...state.currentUser,
              likedEventIds: state.currentUser.likedEventIds.filter(id => id !== action.payload),
            }
          : null,
      };
    case 'ADD_FRIEND':
      return {
        ...state,
        currentUser: state.currentUser
          ? {
              ...state.currentUser,
              friendIds: [...new Set([...state.currentUser.friendIds, action.payload])],
            }
          : null,
      };
    case 'REMOVE_FRIEND':
      return {
        ...state,
        currentUser: state.currentUser
          ? {
              ...state.currentUser,
              friendIds: state.currentUser.friendIds.filter(id => id !== action.payload),
            }
          : null,
      };
    case 'CREATE_EVENT':
      return {
        ...state,
        allEvents: [...state.allEvents, action.payload],
        currentUser: state.currentUser
          ? {
              ...state.currentUser,
              createdEventIds: [...state.currentUser.createdEventIds, action.payload.id],
            }
          : null,
      };
    case 'DELETE_EVENT':
      return {
        ...state,
        allEvents: state.allEvents.filter(e => e.id !== action.payload),
      };
    case 'ADD_REMINDER':
      return {
        ...state,
        currentUser: state.currentUser
          ? {
              ...state.currentUser,
              reminders: [...state.currentUser.reminders, action.payload],
            }
          : null,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        currentUser: action.payload,
      };
    default:
      return state;
  }
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initialize app (load saved data)
  useEffect(() => {
    initializeApp();
  }, []);

  async function initializeApp() {
    try {
      dispatch({ type: 'SET_IS_LOADING', payload: true });

      // Load users
      let users = await Storage.getAllUsers();
      const seedUsers = createSeedUsers();
      
      // Ensure all seed users exist in storage (add any missing ones)
      for (const seedUser of seedUsers) {
        const existingUser = users.find(u => u.id === seedUser.id);
        if (!existingUser) {
          await Storage.saveUser(seedUser);
          users.push(seedUser);
        } else {
          // Update existing seed user to ensure they have latest data
          const updatedSeedUser = { ...seedUser, ...existingUser };
          await Storage.saveUser(updatedSeedUser);
          users = users.map(u => u.id === seedUser.id ? updatedSeedUser : u);
        }
      }
      
      dispatch({ type: 'SET_ALL_USERS', payload: users });

      // Load events - always reload from JSON to ensure latest events are used
      const events = initialEventsData.events as Event[];
      // Clear old events and save new ones
      const oldEvents = await Storage.getAllEvents();
      for (const oldEvent of oldEvents) {
        await Storage.deleteEvent(oldEvent.id);
      }
      // Save new events
      for (const event of events) {
        await Storage.saveEvent(event);
      }
      dispatch({ type: 'SET_ALL_EVENTS', payload: events });

      // Load current user (from session token)
      const sessionToken = await Storage.getSessionToken();
      if (sessionToken) {
        const user = await Storage.getUser(sessionToken);
        dispatch({ type: 'SET_CURRENT_USER', payload: user || null });
      }

      dispatch({ type: 'SET_IS_LOADING', payload: false });
    } catch (error) {
      console.error('Error initializing app:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to initialize app' });
      dispatch({ type: 'SET_IS_LOADING', payload: false });
    }
  }

  // Context actions
  const value: AppContextType = {
    // State
    currentUser: state.currentUser,
    allEvents: state.allEvents,
    allUsers: state.allUsers,
    isLoading: state.isLoading,
    error: state.error,

    // Setters
    setCurrentUser: (user) => dispatch({ type: 'SET_CURRENT_USER', payload: user }),
    setAllEvents: (events) => dispatch({ type: 'SET_ALL_EVENTS', payload: events }),
    setAllUsers: (users) => dispatch({ type: 'SET_ALL_USERS', payload: users }),
    setIsLoading: (loading) => dispatch({ type: 'SET_IS_LOADING', payload: loading }),
    setError: (error) => dispatch({ type: 'SET_ERROR', payload: error }),

    // Auth actions
    signUp: async (email, password, name, age, location, avatar?: string) => {
      try {
        dispatch({ type: 'SET_ERROR', payload: null });
        
        // Check if user exists
        const existingUser = state.allUsers.find(u => u.email === email);
        if (existingUser) {
          throw new Error('Email already registered');
        }

        // Create new user
        const newUser: User = {
          id: `user_${Date.now()}`,
          email,
          password,
          name,
          age,
          location,
          bio: '',
          avatar: avatar,
          interests: [],
          personalityType: 'introvert',
          eventSizePreference: 'any',
          friendIds: [],
          likedEventIds: [],
          createdEventIds: [],
          reminders: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        // Save to storage
        await Storage.saveUser(newUser);
        await Storage.setSessionToken(newUser.id);

        // Update context
        dispatch({ type: 'SET_ALL_USERS', payload: [...state.allUsers, newUser] });
        dispatch({ type: 'SET_CURRENT_USER', payload: newUser });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Sign up failed';
        dispatch({ type: 'SET_ERROR', payload: message });
        throw error;
      }
    },

    signIn: async (email, password) => {
      try {
        dispatch({ type: 'SET_ERROR', payload: null });

        // Find user by email and password
        const user = state.allUsers.find(u => u.email === email && u.password === password);
        if (!user) {
          throw new Error('Invalid email or password');
        }

        // Save session
        await Storage.setSessionToken(user.id);
        dispatch({ type: 'SET_CURRENT_USER', payload: user });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Sign in failed';
        dispatch({ type: 'SET_ERROR', payload: message });
        throw error;
      }
    },

    signOut: async () => {
      try {
        await Storage.clearSessionToken();
        dispatch({ type: 'SET_CURRENT_USER', payload: null });
      } catch (error) {
        console.error('Sign out error:', error);
      }
    },

    updateUserProfile: async (updates) => {
      try {
        if (!state.currentUser) throw new Error('No user logged in');

        const updated = { ...state.currentUser, ...updates, updatedAt: Date.now() };
        await Storage.saveUser(updated);
        dispatch({ type: 'UPDATE_USER', payload: updated });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Update failed';
        dispatch({ type: 'SET_ERROR', payload: message });
        throw error;
      }
    },

    // Event actions
    likeEvent: async (eventId) => {
      try {
        if (!state.currentUser) return;
        
        // Create updated user with new liked event
        const updatedUser = {
          ...state.currentUser,
          likedEventIds: [...new Set([...state.currentUser.likedEventIds, eventId])],
        };
        
        // Update context - dispatch both actions to ensure state is fully updated
        dispatch({ type: 'ADD_LIKED_EVENT', payload: eventId });
        dispatch({ type: 'SET_CURRENT_USER', payload: updatedUser });
        
        // Update event attendees
        const event = state.allEvents.find(e => e.id === eventId);
        if (event && !event.attendeeIds.includes(state.currentUser.id)) {
          const updatedEvent = {
            ...event,
            attendeeIds: [...event.attendeeIds, state.currentUser.id],
          };
          await Storage.saveEvent(updatedEvent);
          dispatch({ type: 'SET_ALL_EVENTS', payload: state.allEvents.map(e => e.id === eventId ? updatedEvent : e) });
        }

        // Save updated user to storage
        await Storage.saveUser(updatedUser);
      } catch (error) {
        console.error('Like event error:', error);
      }
    },

    unlikeEvent: async (eventId) => {
      try {
        if (!state.currentUser) return;
        
        // Create updated user without the unliked event
        const updatedUser = {
          ...state.currentUser,
          likedEventIds: state.currentUser.likedEventIds.filter(id => id !== eventId),
        };
        
        // Update context - dispatch both actions to ensure state is fully updated
        dispatch({ type: 'REMOVE_LIKED_EVENT', payload: eventId });
        dispatch({ type: 'SET_CURRENT_USER', payload: updatedUser });
        
        // Update event attendees
        const event = state.allEvents.find(e => e.id === eventId);
        if (event) {
          const updatedEvent = {
            ...event,
            attendeeIds: event.attendeeIds.filter(id => id !== state.currentUser!.id),
          };
          await Storage.saveEvent(updatedEvent);
          dispatch({ type: 'SET_ALL_EVENTS', payload: state.allEvents.map(e => e.id === eventId ? updatedEvent : e) });
        }

        // Save updated user to storage
        await Storage.saveUser(updatedUser);
      } catch (error) {
        console.error('Unlike event error:', error);
      }
    },

    createEvent: async (eventData) => {
      try {
        const newEvent: Event = {
          ...eventData,
          id: `evt_${Date.now()}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        await Storage.saveEvent(newEvent);
        dispatch({ type: 'CREATE_EVENT', payload: newEvent });

        if (state.currentUser) {
          await Storage.saveUser(state.currentUser);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Create event failed';
        dispatch({ type: 'SET_ERROR', payload: message });
        throw error;
      }
    },

    // Friend actions
    addFriend: async (friendId) => {
      try {
        if (!state.currentUser) return;
        
        // Create updated user with new friend
        const updatedUser = {
          ...state.currentUser,
          friendIds: [...new Set([...state.currentUser.friendIds, friendId])],
        };
        
        // Update context
        dispatch({ type: 'ADD_FRIEND', payload: friendId });

        // Mutual friend add
        const friend = state.allUsers.find(u => u.id === friendId);
        if (friend && !friend.friendIds.includes(state.currentUser.id)) {
          const updatedFriend = {
            ...friend,
            friendIds: [...new Set([...friend.friendIds, state.currentUser.id])],
          };
          await Storage.saveUser(updatedFriend);
          // Update friend in allUsers
          dispatch({ 
            type: 'SET_ALL_USERS', 
            payload: state.allUsers.map(u => u.id === friendId ? updatedFriend : u) 
          });
        }

        // Save updated user to storage
        await Storage.saveUser(updatedUser);
      } catch (error) {
        console.error('Add friend error:', error);
      }
    },

    removeFriend: async (friendId) => {
      try {
        if (!state.currentUser) return;
        
        // Create updated user without the removed friend
        const updatedUser = {
          ...state.currentUser,
          friendIds: state.currentUser.friendIds.filter(id => id !== friendId),
        };
        
        // Update context
        dispatch({ type: 'REMOVE_FRIEND', payload: friendId });

        // Mutual friend remove
        const friend = state.allUsers.find(u => u.id === friendId);
        if (friend) {
          const updatedFriend = {
            ...friend,
            friendIds: friend.friendIds.filter(id => id !== state.currentUser!.id),
          };
          await Storage.saveUser(updatedFriend);
          // Update friend in allUsers
          dispatch({ 
            type: 'SET_ALL_USERS', 
            payload: state.allUsers.map(u => u.id === friendId ? updatedFriend : u) 
          });
        }

        // Save updated user to storage
        await Storage.saveUser(updatedUser);
      } catch (error) {
        console.error('Remove friend error:', error);
      }
    },

    // Reminder actions
    addReminder: async (reminder) => {
      try {
        const newReminder: Reminder = {
          ...reminder,
          id: `rem_${Date.now()}`,
          createdAt: Date.now(),
        };

        dispatch({ type: 'ADD_REMINDER', payload: newReminder });

        if (state.currentUser) {
          await Storage.saveUser(state.currentUser);
        }
      } catch (error) {
        console.error('Add reminder error:', error);
      }
    },

    removeReminder: async (reminderId) => {
      try {
        if (state.currentUser) {
          const updated = {
            ...state.currentUser,
            reminders: state.currentUser.reminders.filter(r => r.id !== reminderId),
          };
          dispatch({ type: 'UPDATE_USER', payload: updated });
          await Storage.saveUser(updated);
        }
      } catch (error) {
        console.error('Remove reminder error:', error);
      }
    },

    deleteEvent: async (eventId: string) => {
      try {
        await Storage.deleteEvent(eventId);
        dispatch({ type: 'DELETE_EVENT', payload: eventId });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Delete event failed';
        dispatch({ type: 'SET_ERROR', payload: message });
        throw error;
      }
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Helper: Create seed users
function createSeedUsers(): User[] {
  return [
    {
      id: 'user_1',
      email: 'angelina@example.com',
      password: 'password',
      name: 'Angelina',
      age: 21,
      location: 'Kingston upon Thames',
      bio: 'Detail-oriented, love meaningful conversations',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&q=90',
      interests: ['Art', 'Music', 'Food'],
      personalityType: 'introvert',
      eventSizePreference: 'small',
      friendIds: ['user_3', 'user_5'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_2',
      email: 'cody@example.com',
      password: 'password',
      name: 'Cody',
      age: 20,
      location: 'Richmond upon Thames',
      bio: 'Music enthusiast, always up for adventure',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&q=90',
      interests: ['Music', 'Tech', 'Fitness'],
      personalityType: 'extrovert',
      eventSizePreference: 'large',
      friendIds: ['user_4', 'user_6'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_3',
      email: 'sarah@example.com',
      password: 'password',
      name: 'Sarah',
      age: 22,
      location: 'Wimbledon, London',
      bio: 'Yoga instructor and wellness enthusiast',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&q=90',
      interests: ['Fitness', 'Food', 'Art'],
      personalityType: 'introvert',
      eventSizePreference: 'medium',
      friendIds: ['user_1', 'user_7'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_4',
      email: 'james@example.com',
      password: 'password',
      name: 'James',
      age: 23,
      location: 'Kingston upon Thames',
      bio: 'Tech startup founder, love networking events',
      interests: ['Tech', 'Music', 'Sports'],
      personalityType: 'extrovert',
      eventSizePreference: 'large',
      friendIds: ['user_2', 'user_8'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_5',
      email: 'emma@example.com',
      password: 'password',
      name: 'Emma',
      age: 21,
      location: 'Putney, London',
      bio: 'Photography lover and art gallery regular',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&q=90',
      interests: ['Art', 'Food', 'Music'],
      personalityType: 'introvert',
      eventSizePreference: 'small',
      friendIds: ['user_1', 'user_9'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_6',
      email: 'mike@example.com',
      password: 'password',
      name: 'Mike',
      age: 24,
      location: 'Surbiton, London',
      bio: 'Basketball player and fitness coach',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&q=90',
      interests: ['Sports', 'Fitness', 'Tech'],
      personalityType: 'extrovert',
      eventSizePreference: 'medium',
      friendIds: ['user_2', 'user_10'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_7',
      email: 'lisa@example.com',
      password: 'password',
      name: 'Lisa',
      age: 20,
      location: 'New Malden, London',
      bio: 'Vegan chef and cooking workshop host',
      interests: ['Food', 'Art', 'Fitness'],
      personalityType: 'introvert',
      eventSizePreference: 'small',
      friendIds: ['user_3', 'user_8'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_8',
      email: 'david@example.com',
      password: 'password',
      name: 'David',
      age: 25,
      location: 'Twickenham, London',
      bio: 'Rock climbing enthusiast and adventure seeker',
      interests: ['Fitness', 'Sports', 'Tech'],
      personalityType: 'extrovert',
      eventSizePreference: 'large',
      friendIds: ['user_4', 'user_7'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_9',
      email: 'sophie@example.com',
      password: 'password',
      name: 'Sophie',
      age: 22,
      location: 'Teddington, London',
      bio: 'Singer-songwriter and open mic regular',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&q=90',
      interests: ['Music', 'Art', 'Food'],
      personalityType: 'introvert',
      eventSizePreference: 'medium',
      friendIds: ['user_5', 'user_10'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'user_10',
      email: 'alex@example.com',
      password: 'password',
      name: 'Alex',
      age: 23,
      location: 'Raynes Park, London',
      bio: 'Software developer and hackathon organizer',
      interests: ['Tech', 'Sports', 'Music'],
      personalityType: 'extrovert',
      eventSizePreference: 'large',
      friendIds: ['user_6', 'user_9'],
      likedEventIds: [],
      createdEventIds: [],
      reminders: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  ];
}
