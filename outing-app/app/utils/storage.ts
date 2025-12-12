import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Event } from '../types';
import { STORAGE_KEYS } from './constants';

// User operations
export async function saveUser(user: User): Promise<void> {
  try {
    const users = await getAllUsers();
    const filtered = users.filter(u => u.id !== user.id);
    const updated = [...filtered, user];
    await AsyncStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving user:', error);
    throw error;
  }
}

export async function getUser(userId: string): Promise<User | null> {
  try {
    const users = await getAllUsers();
    return users.find(u => u.id === userId) || null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}

export async function getAllUsers(): Promise<User[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.ALL_USERS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting all users:', error);
    return [];
  }
}

// Event operations
export async function saveEvent(event: Event): Promise<void> {
  try {
    const events = await getAllEvents();
    const filtered = events.filter(e => e.id !== event.id);
    const updated = [...filtered, event];
    await AsyncStorage.setItem(STORAGE_KEYS.ALL_EVENTS, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving event:', error);
    throw error;
  }
}

export async function getAllEvents(): Promise<Event[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.ALL_EVENTS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting all events:', error);
    return [];
  }
}

export async function deleteEvent(eventId: string): Promise<void> {
  try {
    const events = await getAllEvents();
    const updated = events.filter(e => e.id !== eventId);
    await AsyncStorage.setItem(STORAGE_KEYS.ALL_EVENTS, JSON.stringify(updated));
  } catch (error) {
    console.error('Error deleting event:', error);
    throw error;
  }
}

// Session management
export async function setSessionToken(userId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SESSION_TOKEN, userId);
  } catch (error) {
    console.error('Error setting session:', error);
    throw error;
  }
}

export async function getSessionToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
}

export async function clearSessionToken(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN);
  } catch (error) {
    console.error('Error clearing session:', error);
    throw error;
  }
}

// Clear all data (dev/testing only)
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
}
