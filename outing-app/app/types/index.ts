// User
export interface User {
  id: string;
  email: string;
  password: string; // Plain text MVP
  name: string;
  age: number;
  location: string;
  bio: string;
  avatar?: string; // URL or emoji
  interests: string[]; // ["Music", "Food", "Sports"]
  personalityType: "introvert" | "extrovert";
  eventSizePreference: "small" | "medium" | "large" | "any";
  friendIds: string[];
  likedEventIds: string[];
  discardedEventIds?: string[];
  createdEventIds: string[];
  reminders: Reminder[];
  createdAt: number;
  updatedAt: number;
}

// Event
export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  date: number; // Timestamp
  time: string; // "14:30"
  location: string;
  address?: string;
  price: string; // "Free", "$10"
  image?: string; // URL
  organizerId: string;
  attendeeIds: string[];
  capacity?: number;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}

// Reminder
export interface Reminder {
  id: string;
  eventId: string;
  userId: string;
  timeBefore: number; // Milliseconds
  notified: boolean;
  createdAt: number;
  scheduledTime?: number;
}

// App Context
export interface AppContextType {
  // State
  currentUser: User | null;
  allEvents: Event[];
  allUsers: User[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setCurrentUser: (user: User | null) => void;
  setAllEvents: (events: Event[]) => void;
  setAllUsers: (users: User[]) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // User actions
  signUp: (email: string, password: string, name: string, age: number, location: string, avatar?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;

  // Event actions
  likeEvent: (eventId: string) => Promise<void>;
  unlikeEvent: (eventId: string) => Promise<void>;
  createEvent: (event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteEvent: (eventId: string) => Promise<void>;

  // Friend actions
  addFriend: (friendId: string) => Promise<void>;
  removeFriend: (friendId: string) => Promise<void>;

  // Reminder actions
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt'>) => Promise<void>;
  removeReminder: (reminderId: string) => Promise<void>;
}

