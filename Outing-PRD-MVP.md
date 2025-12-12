# OUTING - Product Requirements Document (MVP)

**Version:** 1.0 MVP  
**Date:** December 11, 2025  
**Project:** Outing - Event Discovery App  
**Status:** Ready for Development  

---

## **EXECUTIVE SUMMARY**

**Outing** is a mobile-first event discovery platform that combines Tinder-style swiping mechanics with intelligent event filtering to help young urbanites (ages 18-35) discover, attend, and share events that match their personality and social comfort level.

**Vision:** Make finding the right event as intuitive as swiping left and right.

**Target Users:**
- **Angelina** (21, Economics, London/Kent) – Detail-oriented introvert seeking small, curated events with full transparency
- **Cody** (20, Music Tech, London) – Social extrovert seeking high-energy group experiences and networking
- **Broader Base:** Students, young professionals, event enthusiasts across London and surrounding areas

**MVP Scope:** Core discovery, saving, reminder, and event creation features with local storage authentication.

---

## **1. PRODUCT OVERVIEW**

### 1.1 Core Value Proposition

Outing solves the **event discovery paradox**: There are thousands of events happening, but finding one that's actually right for *you* is exhausting.

**Key Differentiator:**
- Unlike EventBrite (catalog-heavy, overwhelming)
- Unlike Instagram (reactive, algorithm-driven)
- **Outing** = Proactive discovery + Personal transparency (see attendees, know the vibe before you commit)

### 1.2 Brand Identity

**Name:** Outing  
**Tagline:** "Discover events that fit YOUR vibe."  
**Brand Colors:**
- Primary Green: `#63906a` (rgb(99, 144, 106)) – Trust, nature, growth
- Brown: `#715236` (rgb(113, 82, 54)) – Warmth, grounding, community
- Cream: `#e9e6dd` (rgb(233, 230, 221)) – Approachability, clarity, background

**Tone:** Friendly, encouraging, low-pressure (not FOMO-inducing like most event apps)

---

## **2. USER PERSONAS**

### 2.1 Angelina - The Detail-Oriented Introvert

**Demographics:**
- Age: 21
- Location: London/Kent
- Education: Economics (University of London/Kent)
- Personality: Introverted, reflective, values quality over quantity

**Psychographics:**
- Core Values: Personal growth, meaningful connections, authenticity
- Interests: Quiet social activities, learning, small-group experiences
- Lifestyle: Prefers planning events in advance; researches thoroughly before attending
- Decision-Making: Reads reviews, checks attendee lists, evaluates comfort level

**Pain Points:**
- Hesitant to attend events alone; fears being uncomfortable or out of place
- Hard to find events that match her niche interests (art, quiet networking, small seminars)
- Doesn't see who else is attending until after committing
- Can't easily vet event "vibe"

**How Outing Helps:**
- See other attendees before deciding
- Filter by event size (small = intimate, curated)
- Detailed host profiles and event descriptions
- "Solo-friendly" event tags
- Attendee list provides comfort and social proof

---

### 2.2 Cody - The Experience Extrovert

**Demographics:**
- Age: 20
- Location: London
- Education: Music Technology (University of West London)
- Personality: Extroverted, social, seeks spontaneity and connection

**Psychographics:**
- Core Values: Building friendships, creative collaboration, energy, music community
- Interests: Live music, concerts, jam sessions, community events
- Lifestyle: Active on social media; checks Instagram and campus boards daily; attends spontaneously
- Decision-Making: Influenced by friends' recommendations; goes to high-energy events; FOMO-driven

**Pain Points:**
- Event info scattered across Instagram, campus boards, and word-of-mouth
- Wants to know who's going and coordinate with friends
- Needs quick, schedule-friendly event discovery
- Wants to connect with other musicians and event enthusiasts

**How Outing Helps:**
- Centralized discovery feed tailored to music/social events
- See who else is attending; quick way to coordinate with friends
- Smart notifications about events from friends
- Create and share events directly with network
- Quick "Share" button to broadcast events to Instagram/messaging

---

### 2.3 General User Base

- **Age Range:** 18-35
- **Location:** London-based (expandable)
- **Tech Savviness:** Comfortable with mobile apps, familiar with swiping (Tinder, TikTok)
- **Motivation:** Finding community, trying new experiences, networking, fun

---

## **3. USER FLOWS**

### 3.1 First-Time User (Onboarding)

```
1. App Opens → Onboarding Screen
2. User Taps "Sign Up"
3. Enter Email & Password → Basic Profile (name, age, location, bio)
4. Select Interests (multi-select checkboxes)
5. Choose Personality Type (Introvert/Extrovert)
6. Set Event Size Preference (Small/Medium/Large/Any)
7. Tap "Done" → Auto-logged in → Discover Screen
```

### 3.2 Discovering & Swiping

```
1. User on Discover Screen
2. Views event card with image, title, date, location, price, attendee count
3. Swipe Right → Event saved to "Liked" list + event updated with user as attendee
4. Swipe Left → Event discarded (not saved)
5. Tap Card → Full event details modal (description, organizer, all attendees, remind/attend buttons)
6. Set Reminder → Choose timing (15 min, 30 min, 1 hour, 1 day before)
7. Continue swiping or switch to other tabs
```

### 3.3 Saving & Managing Events

```
1. User swipes right → Event saved to "Liked" tab
2. User goes to "Liked" screen → See all saved events in grid
3. Tap event → View details modal (same as Discover)
4. Tap "Remind Me" → Set reminder for event date
5. Tap "Share" → Share to Instagram/Messaging
6. Swipe to delete from likes (undo available)
```

### 3.4 Friends & Social

```
1. User goes to "Friends" tab
2. Taps "+ Add Friend" button
3. Search or see suggested users
4. Tap user → See their profile, mutual liked events, option to add
5. Confirm add → User added to friends list
6. See friend's activity (e.g., "Jake liked Beach Volleyball Tournament")
7. Can view which events friends are attending
```

### 3.5 Creating an Event

```
1. User on Profile tab → Taps "+ Create Event" button
2. Modal opens with form:
   - Event Title
   - Category (dropdown)
   - Date & Time (date picker + time picker)
   - Location (text input or map search)
   - Price (Free, $X, etc.)
   - Description (textarea)
   - Cover Image (URL input or upload)
3. User submits → Event saved to database
4. Event creator auto-added as organizer/attendee
5. Event visible to other users in Discover tab
6. Creator can edit event details (edit button on Profile → My Events)
```

### 3.6 User Profile & Settings

```
1. User on Profile tab
2. See profile card: Avatar, name, age, location, bio, stats (events liked, friends, created)
3. Tap "Edit Profile" → Modal to update name, age, location, bio, interests, personality type
4. See "My Events" section (list of events they've created)
5. Tap "Create Event" button
6. See Settings: Notifications, Privacy, Logout
7. Tap Logout → Clear session, return to Onboarding
```

---

## **4. FEATURE SPECIFICATIONS**

### 4.1 Authentication (MVP: Local Storage)

**Implementation:**
- Email/password registration (no validation, no hashing)
- Simple string-match login
- Session token stored in AsyncStorage
- Auto-login on app open if session exists
- Logout clears session and liked events (optional: persist likes)

**No:** Email verification, password reset, 2FA, OAuth

---

### 4.2 Discover Screen (Core Feature)

**Layout:**
- SafeAreaView container
- Header: "Discover Events" title + notification icon
- Horizontal category filter tabs (All, Music, Food, Sports, Art, Tech, Fitness)
- Main card container (full-screen or near-full card)
- Swipeable event card
- Action buttons (❌ Dislike, ❤️ Like) below card

**Event Card Display:**
- Background image with gradient overlay
- Category badge (top right)
- Attendee avatars (top left, max 3 shown + "+N more")
- Title (large, bold, bottom overlay)
- Details (time, location, price) - bottom overlay
- Tap to open full details modal

**Swipe Mechanics:**
- Drag card left/right with finger
- Visual feedback: Card tilts and scales during drag
- Threshold: ~150px to trigger action
- Swipe right (>150px) → Like (green highlight) → Card exits animation → Next card loads
- Swipe left (<-150px) → Dislike (brown highlight) → Card exits animation → Next card loads
- Snap back if released before threshold

**Category Filters:**
- Horizontal scroll, sticky at top
- "All" active by default
- Active tab: green background, white text
- Inactive tab: cream background, brown text
- Tap to filter → Reset card index to 0
- Filters persist during session

**Empty State:**
- "No more events to discover!" message
- Subtitle: "Try changing filters or come back later"
- "Reset & Browse Again" button (resets index + category filter)

---

### 4.3 Event Details Modal

**Trigger:** User taps event card

**Content (Scrollable):**
1. Large event image (300px height)
2. Close button (top right, brown circle with ✕)
3. Title, category, date badge
4. Details row (time icon + time, location icon + location, price icon + price)
5. Description (full text, scrollable)
6. "Who's Going" section (attendee count + "View All" button)
7. Organizer info (if space allows)

**Actions (Bottom, sticky):**
- "🤍 Save Event" button (green, full width) – saves to liked if not already saved
- "🔔 Set Reminder" button (secondary style)

**Functionality:**
- Dismissible by tapping close button or swiping down
- Updates like status if user saves from modal
- Links to reminder modal (see below)

---

### 4.4 Set Reminder Modal

**Trigger:** User taps "Remind Me" in event details

**Content:**
- Title: "Set Reminder"
- Reminder options (4 buttons, tap to select):
  - "15 min before"
  - "30 min before"
  - "1 hour before"
  - "1 day before"
- "Set Reminder" submit button (green)
- Close button

**Functionality:**
- Store reminder in user's reminders array
- On app startup, check if any reminders are within 15 min of now
- Show local notification if supported (use Expo Notifications)
- Mark reminder as "notified" to avoid duplicates

---

### 4.5 Liked Screen (Saved Events)

**Layout:**
- SafeAreaView
- Header: "Liked Events" title + Sort dropdown
- FlatList in 2-column grid layout
- Each grid item: Event image (ratio 1:1), title (2 lines max), date badge

**Sorting Options:**
- "Recently Saved" (default, most recent first)
- "By Date" (earliest first)
- "By Category" (alphabetical)

**Interactions:**
- Tap grid item → Open event details modal (same as Discover)
- Long-press → Swipe to delete option (or X button on card)
- Delete → Remove from likedEventIds, user removed from event's attendeeIds
- Undo after delete (toast notification with 3-second undo button)

**Empty State:**
- "No saved events yet" message
- "Go to Discover tab to find events!"

---

### 4.6 Friends Screen

**Layout:**
- SafeAreaView
- Header: "Friends" title + "+ Add Friend" button (green)
- FlatList of friends
- Each row: Avatar, name, activity/status, remove button

**Friend Card Row:**
- Circular avatar (green background, white initial)
- Name (bold, brown)
- Activity: "Going to [Event Title]" or "Liked X events" or "Online/Offline"
- Remove button (text, "Remove")

**Add Friend Modal:**
- Trigger: "+ Add Friend" button
- Content: List of other users (all users except current user and existing friends)
- Search bar (optional MVP: skip, just show all)
- Tap user → Add friend, close modal
- User added to currentUser.friendIds and vice versa (mutual)

**Friend Profile (Optional MVP):**
- Tap friend row → View their profile (same as own profile but read-only)
- See their liked events, created events, mutual events

**Empty State:**
- "No friends yet" message
- "Add a friend to see their activity!"

---

### 4.7 Profile Screen

**Layout:**
- SafeAreaView with ScrollView
- User card section (avatar, name/age, location, bio)
- Stats row (3 boxes: events liked, friends, events created)
- "Edit Profile" button
- "My Events Created" section
- "+ Create Event" button
- Settings section (toggle buttons for Notifications, Privacy, About, Logout)

**User Card:**
- Circular avatar (brown background, white initial)
- Name + age on one line
- Location (secondary text)
- Bio (editable, 100 char limit)

**Stats:**
- 3 stat boxes in a row, equally spaced
- Each shows number + label
- Tappable to drill down (optional)

**My Events Section:**
- List of events created by user
- Each event row: Title, date, attendee count
- Tap to edit (optional MVP: just view details)
- Delete event button (X icon)

**Create Event Button:**
- Large, green, full width
- Trigger create event modal

**Settings:**
- List of settings items
- "🔔 Notifications" (toggle, optional MVP)
- "🔒 Privacy" (tap to open settings, optional MVP)
- "ℹ️ About" (tap to show app version, optional MVP)
- "🚪 Logout" (tap to confirm logout) – RED TEXT

---

### 4.8 Create Event Modal

**Trigger:** Profile tab → "+ Create Event" button

**Layout:**
- Modal with SafeAreaView
- Scrollable form
- Title: "Create Event"
- Close button (top right, X)

**Form Fields:**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Event Title | TextInput | Yes | Max 60 chars |
| Category | Picker | Yes | Dropdown: Music, Food, Sports, Art, Tech, Fitness |
| Date | DatePickerIOS / TextInput | Yes | Future dates only; format YYYY-MM-DD |
| Time | TimePickerIOS / TextInput | Yes | Format HH:MM (24-hour) |
| Location | TextInput | Yes | City/venue name; no map search MVP |
| Price | TextInput | Yes | "Free", "$10", "$25", etc. |
| Description | TextInput (multiline) | No | Max 500 chars; optional |
| Image URL | TextInput | No | HTTP(S) URL to cover image |

**Validation:**
- Title: non-empty, max 60 chars
- Category: must select
- Date: must be future date
- Location: non-empty
- Price: non-empty
- Error messages displayed above submit button

**Form Actions:**
- "Create Event" button (green, full width) – submits form
- "Clear" button (optional, secondary)
- Close button (top right, X)

**On Submit:**
- Generate event ID (e.g., `evt_${Date.now()}`)
- Add current user as organizerId
- Add current user to attendeeIds
- Save event to storage (and allEvents in context)
- Close modal
- Toast: "Event created! ✓"
- Redirect to Discover tab or stay on Profile (optional: show in "My Events")

---

### 4.9 Edit Profile Modal

**Trigger:** Profile tab → "Edit Profile" button

**Form Fields:**
- Name (TextInput, required)
- Age (TextInput, numeric, required, >=18)
- Location (TextInput, required)
- Bio (TextInput, multiline, optional, max 100 chars)
- Interests (Checkbox list: Music, Food, Sports, Art, Tech, Fitness)
- Personality Type (Radio buttons: Introvert / Extrovert)
- Event Size Preference (Radio buttons: Small / Medium / Large / Any)

**Actions:**
- "Save Changes" button (green)
- "Cancel" button (secondary)

**On Submit:**
- Validate all required fields
- Update currentUser in context and storage
- Close modal
- Toast: "Profile updated! ✓"

---

## **5. DATA MODELS & SCHEMA**

### 5.1 User

```typescript
interface User {
  id: string; // UUID or timestamp-based
  email: string;
  password: string; // Plain text MVP (no hashing)
  name: string;
  age: number;
  location: string;
  bio: string;
  avatar?: string; // URL or emoji placeholder
  interests: string[]; // ["Music", "Food", "Sports"]
  personalityType: "introvert" | "extrovert";
  eventSizePreference: "small" | "medium" | "large" | "any";
  friendIds: string[]; // IDs of friends
  likedEventIds: string[]; // IDs of saved events
  discardedEventIds?: string[]; // IDs of swiped-left events (optional tracking)
  createdEventIds: string[]; // IDs of events created by user
  reminders: Reminder[]; // Array of reminders
  createdAt: number; // Timestamp
  updatedAt: number; // Timestamp
}
```

### 5.2 Event

```typescript
interface Event {
  id: string; // UUID or timestamp-based
  title: string;
  description: string;
  category: string; // "Music", "Food", "Sports", "Art", "Tech", "Fitness"
  date: number; // Timestamp (milliseconds)
  time: string; // "14:30" (HH:MM format)
  location: string; // "Shoreditch, London"
  address?: string; // Full address (optional)
  price: string; // "Free", "$10", "$25", etc.
  image?: string; // URL to event cover image
  organizerId: string; // User ID of event creator
  attendeeIds: string[]; // Array of user IDs attending
  capacity?: number; // Max attendees (optional)
  tags?: string[]; // Additional tags (e.g., "solo-friendly", "beginner")
  createdAt: number; // Timestamp
  updatedAt: number; // Timestamp
}
```

### 5.3 Reminder

```typescript
interface Reminder {
  id: string; // UUID or timestamp-based
  eventId: string; // Link to event
  userId: string; // Link to user
  timeBefore: number; // Milliseconds before event (e.g., 900000 = 15 min)
  notified: boolean; // Has notification been sent?
  createdAt: number; // Timestamp
  scheduledTime?: number; // Timestamp when notification should fire
}
```

### 5.4 Storage Keys (AsyncStorage)

```
"outing:user" → Current user object (serialized JSON)
"outing:users" → All users array (for friends, login lookup)
"outing:events" → All events array (serialized JSON)
"outing:session_token" → Session token/user ID for auto-login
"outing:user_${userId}:likes" → User's liked event IDs (alternative to storing in User)
"outing:user_${userId}:reminders" → User's reminders (alternative)
```

---

## **6. TECHNICAL ARCHITECTURE**

### 6.1 Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Expo | ^51.0.0 |
| Runtime | React Native | ^0.73.0 |
| Language | TypeScript | ^5.0.0 |
| Navigation | React Navigation | ^6.0.0 |
| State Management | Context API + useReducer | Built-in |
| Storage | @react-native-async-storage | ^1.21.0 |
| Animations | React Native Animated API | Built-in |
| Gestures | React Native Gesture Handler | ^2.14.0 |
| Reanimated | React Native Reanimated | ^3.5.0 |
| Date/Time | date-fns | ^2.30.0 (optional) |
| Icons | react-native-vector-icons (Feather) | ^10.0.0 (optional) |

**No external UI frameworks** (all custom components).

### 6.2 Project Structure

```
outing-app/
├── app/
│   ├── (tabs)/                    # Tab-based navigation
│   │   ├── discover.tsx
│   │   ├── liked.tsx
│   │   ├── friends.tsx
│   │   ├── profile.tsx
│   │   └── _layout.tsx            # Tab navigator config
│   ├── screens/
│   │   ├── OnboardingScreen.tsx
│   │   ├── SplashScreen.tsx        # Initial load/session check
│   │   └── index.tsx              # Root navigation logic
│   ├── components/
│   │   ├── EventCard.tsx
│   │   ├── EventCardSwipeable.tsx
│   │   ├── EventDetailsModal.tsx
│   │   ├── CreateEventModal.tsx
│   │   ├── EditProfileModal.tsx
│   │   ├── SetReminderModal.tsx
│   │   ├── AttendeesModal.tsx
│   │   ├── FriendCard.tsx
│   │   └── common/
│   │       ├── Button.tsx
│   │       ├── TextInput.tsx
│   │       ├── Modal.tsx
│   │       └── LoadingSpinner.tsx
│   ├── context/
│   │   ├── AppContext.tsx         # Global state + reducer
│   │   └── types.ts               # Context types
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useEvents.ts
│   │   ├── useFriends.ts
│   │   ├── useStorage.ts
│   │   └── useSwipe.ts            # Swipe gesture logic
│   ├── utils/
│   │   ├── storage.ts             # AsyncStorage wrapper
│   │   ├── constants.ts           # Colors, categories, etc.
│   │   ├── helpers.ts             # Date formatting, validation
│   │   └── mockData.ts            # Mock events + users (dev)
│   ├── types/
│   │   └── index.ts               # All TypeScript interfaces
│   ├── data/
│   │   └── initialEvents.json     # Mock/seed events
│   ├── styles/
│   │   └── theme.ts               # Global colors, spacing, fonts
│   ├── app.json                   # Expo config
│   ├── App.tsx                    # Root component
│   └── index.ts                   # Entry point
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

### 6.3 State Management Flow

```
┌─────────────────────────────────────────────┐
│         AppContext (Global State)           │
├─────────────────────────────────────────────┤
│ State:                                      │
│  - currentUser: User | null                 │
│  - allEvents: Event[]                       │
│  - allUsers: User[]                         │
│  - isLoading: boolean                       │
│  - error: string | null                     │
│                                             │
│ Actions (via useReducer):                   │
│  - SET_CURRENT_USER                         │
│  - SET_ALL_EVENTS                           │
│  - ADD_LIKED_EVENT                          │
│  - REMOVE_LIKED_EVENT                       │
│  - CREATE_EVENT                             │
│  - ADD_FRIEND                               │
│  - REMOVE_FRIEND                            │
│  - ADD_REMINDER                             │
│  - UPDATE_USER_PROFILE                      │
│  - SIGN_OUT                                 │
└─────────────────────────────────────────────┘
                    ↓
        ┌─────────────────────────┐
        │   Custom Hooks (use*)   │
        ├─────────────────────────┤
        │ useAuth()               │
        │ useEvents()             │
        │ useFriends()            │
        │ useStorage()            │
        └─────────────────────────┘
                    ↓
        ┌─────────────────────────┐
        │   React Components      │
        ├─────────────────────────┤
        │ Screens & Modals        │
        │ (Consume hooks)         │
        └─────────────────────────┘
```

### 6.4 Navigation Structure

```
RootNavigator
├── SplashScreen (check session)
│   ├── → OnboardingScreen (no session)
│   └── → TabNavigator (session exists)
│
└── TabNavigator (if logged in)
    ├── Discover Tab
    │   └── DiscoverScreen
    │       ├── EventDetailsModal
    │       ├── SetReminderModal
    │       └── AttendeesModal
    │
    ├── Liked Tab
    │   └── LikedScreen
    │       └── EventDetailsModal
    │
    ├── Friends Tab
    │   └── FriendsScreen
    │       ├── AddFriendModal
    │       └── FriendProfileScreen
    │
    └── Profile Tab
        └── ProfileScreen
            ├── EditProfileModal
            ├── CreateEventModal
            └── MyEventsScreen
```

---

## **7. USER EXPERIENCE (UX) GUIDELINES**

### 7.1 Color Usage

| Context | Color | Hex | Usage |
|---------|-------|-----|-------|
| Primary Action | Green | #63906a | Buttons, "Like", active states |
| Secondary/Warm | Brown | #715236 | Headers, secondary buttons, "Dislike" |
| Background | Cream | #e9e6dd | Main app background |
| Text Primary | Dark Brown | #3a2a1a | Body text, titles |
| Text Secondary | Gray | #999999 | Subtitles, hints, placeholders |
| Success | Green | #4caf50 | Confirmation messages |
| Error | Red | #c0152f | Error messages, destructive actions |

### 7.2 Typography

| Level | Font Size | Weight | Usage |
|-------|-----------|--------|-------|
| H1 | 28px | Bold (600) | Screen titles, modal titles |
| H2 | 22px | Bold (600) | Card titles, section headers |
| H3 | 18px | SemiBold (500) | Subsection headers |
| Body | 16px | Regular (400) | Body text |
| Caption | 14px | Regular (400) | Details, metadata |
| Tiny | 12px | Regular (400) | Tags, timestamps |

**Font Family:** System default (iOS: -apple-system, Android: Roboto)

### 7.3 Spacing & Layout

| Size | Pixels | Usage |
|------|--------|-------|
| XXS | 4px | Small gaps |
| XS | 8px | Component padding |
| SM | 12px | Internal spacing |
| MD | 16px | Standard padding |
| LG | 24px | Section spacing |
| XL | 32px | Large gaps |

### 7.4 Animations & Transitions

- **Swipe Exit:** 300ms ease-out
- **Card Entrance:** 200ms ease-in
- **Modal Slide:** 250ms ease-in-out
- **Button Press:** 100ms scale feedback
- **Gesture Feedback:** Real-time, no delay

### 7.5 Accessibility (MVP Considerations)

- ✅ Sufficient color contrast (WCAG AA)
- ✅ Touch target minimum 44x44dp
- ✅ Clear, descriptive button labels (no icon-only buttons)
- ✅ Alt text for images (via `accessibilityLabel` on Image components)
- ✅ Keyboard navigation for inputs
- ❌ Screen reader support (nice-to-have post-MVP)

---

## **8. MOCK DATA & SEED EVENTS**

### 8.1 Sample Events (15-20 for MVP)

```json
{
  "events": [
    {
      "id": "evt_1702291200",
      "title": "Indie Music Night @ The Blue Note",
      "description": "Live indie bands. All welcome! No cover before 9pm.",
      "category": "Music",
      "date": 1702377600000,
      "time": "19:00",
      "location": "Shoreditch, London",
      "price": "£15",
      "image": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=300&fit=crop",
      "organizerId": "user_001",
      "attendeeIds": ["user_001", "user_002", "user_003"],
      "capacity": 150,
      "tags": ["beginner-friendly"],
      "createdAt": 1702204800000
    },
    {
      "id": "evt_1702291201",
      "title": "Rooftop Food Festival",
      "description": "Street food from around the world. 50+ vendors.",
      "category": "Food",
      "date": 1702464000000,
      "time": "12:00",
      "location": "Downtown Rooftop, London",
      "price": "Free",
      "image": "https://images.unsplash.com/photo-1555939594-58d7cb561341?w=400&h=300&fit=crop",
      "organizerId": "user_004",
      "attendeeIds": ["user_004", "user_005"],
      "capacity": 500,
      "tags": [],
      "createdAt": 1702204800000
    }
    // ... 13-18 more events
  ]
}
```

### 8.2 Mock Users (5-10 for MVP)

```json
{
  "users": [
    {
      "id": "user_001",
      "email": "angelina@example.com",
      "password": "password123",
      "name": "Angelina",
      "age": 21,
      "location": "London/Kent",
      "bio": "Detail-oriented, love meaningful conversations",
      "interests": ["Art", "Music", "Food"],
      "personalityType": "introvert",
      "eventSizePreference": "small",
      "friendIds": ["user_002"],
      "likedEventIds": ["evt_1702291200"],
      "createdEventIds": [],
      "reminders": [],
      "createdAt": 1702204800000
    },
    {
      "id": "user_002",
      "email": "cody@example.com",
      "password": "password123",
      "name": "Cody",
      "age": 20,
      "location": "London",
      "bio": "Music enthusiast, always up for an adventure",
      "interests": ["Music", "Tech", "Fitness"],
      "personalityType": "extrovert",
      "eventSizePreference": "large",
      "friendIds": ["user_001"],
      "likedEventIds": ["evt_1702291201", "evt_1702291202"],
      "createdEventIds": ["evt_1702291203"],
      "reminders": [],
      "createdAt": 1702204800000
    }
    // ... 3-8 more users
  ]
}
```

---

## **9. API INTEGRATION (OPTIONAL FOR MVP)**

### 9.1 EventBrite API (Optional)

If integrating EventBrite for real events:

```
Endpoint: https://www.eventbriteapi.com/v3/events/search/
Method: GET
Headers: Authorization: Bearer <EVENTBRITE_API_KEY>
Params:
  - location_address: "London, UK"
  - expand: "organizer,venue"
  - size: 50 (per request)

Response: Array of events (map to Event interface)
```

**MVP Approach:** Use mock JSON. If time permits, add EventBrite integration as optional feature.

### 9.2 No Backend Required for MVP

- User auth: localStorage
- Event storage: localStorage + JSON
- Reminders: Local notification (Expo Notifications)
- No server, no database

---

## **10. TESTING STRATEGY (MVP)**

### 10.1 Manual Testing Checklist

**Authentication:**
- [ ] Sign up with email/password
- [ ] Sign in with correct credentials
- [ ] Sign in fails with wrong password
- [ ] Session persists after app restart
- [ ] Logout clears session

**Discover:**
- [ ] Swipe right adds event to likes
- [ ] Swipe left removes from current stack
- [ ] Category filters work
- [ ] Empty state displays after all events swiped
- [ ] Card details modal opens on tap

**Liked:**
- [ ] Saved events display in grid
- [ ] Sorting works (date, category, recently)
- [ ] Delete from likes removes event
- [ ] Empty state when no saves

**Friends:**
- [ ] Add friend works
- [ ] Friends list displays
- [ ] Remove friend works

**Profile:**
- [ ] Edit profile updates info
- [ ] Create event form validation works
- [ ] Created events display in "My Events"
- [ ] Logout works

**Reminders:**
- [ ] Set reminder stores correctly
- [ ] Multiple reminders for same event not allowed
- [ ] Notification fires at correct time (if supported)

### 10.2 Performance Targets

- App startup: <2 seconds
- Swipe animation: 60 FPS (smooth)
- Modal open/close: <300ms
- Screen transitions: <250ms

---

## **11. DEPLOYMENT & RELEASE (POST-MVP)**

### 11.1 Expo Go Testing

1. `expo start` in development
2. Scan QR code with Expo Go app
3. Test on iOS and Android devices

### 11.2 Standalone Build (Future)

```bash
eas build --platform ios
eas build --platform android
```

### 11.3 App Store / Play Store (Future)

- TestFlight (iOS)
- Internal Testing Track (Google Play)
- Full release after beta validation

---

## **12. SUCCESS METRICS (MVP LAUNCH)**

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Zero Crashes | 100% in happy paths | Manual testing + error logs |
| Swipe Responsiveness | 60 FPS | Visual inspection, React DevTools Profiler |
| Session Persistence | Works 100% | Test logout/login cycle |
| Event Creation | Creates without error | Create 5 events, verify in Discover |
| All Buttons Functional | 100% | Click every button on every screen |
| Brand Colors Applied | Consistent on all screens | Visual inspection |

---

## **13. OUT OF SCOPE (MVP)**

❌ Backend server/database  
❌ Real authentication (OAuth, email verification)  
❌ AI-powered recommendations  
❌ Map view for events  
❌ In-app messaging/chat  
❌ Payment processing  
❌ Event reviews/ratings  
❌ User search (friends added by name only)  
❌ Push notifications (local notifications only)  
❌ Analytics / Tracking  
❌ Admin dashboard  
❌ Community moderation  

---

## **14. DEPENDENCIES & EXTERNAL RESOURCES**

### 14.1 What You Must Supply

| Item | Source | Why |
|------|--------|-----|
| Event Images (URLs) | Unsplash, Pexels, custom | Card backgrounds |
| Mock Event Data | Your research or EventBrite API (optional) | Populate app with realistic events |
| EventBrite API Key (optional) | EventBrite Developer Dashboard | Real event data integration |
| Expo Credentials | Expo Account | Building/deploying |

### 14.2 What Cursor Will Generate

✅ All TypeScript interfaces  
✅ All React components  
✅ All hooks and context  
✅ All navigation setup  
✅ All styling (custom, no external UI libs)  
✅ Storage/utility functions  
✅ Form validation  
✅ Mock data structure  

---

## **15. TIMELINE & MILESTONES**

**Total Development Time: 2-3 weeks (estimated)**

| Phase | Tasks | Duration |
|-------|-------|----------|
| **Phase 1: Setup** | Project init, folder structure, interfaces, navigation | 1-2 days |
| **Phase 2: Auth & Context** | Onboarding, login/signup, global state | 2-3 days |
| **Phase 3: Discover** | Card component, swipe logic, details modal | 3-4 days |
| **Phase 4: Liked & Friends** | Grid, sorting, friend management | 2-3 days |
| **Phase 5: Profile & Events** | Profile edit, event creation, reminders | 2-3 days |
| **Phase 6: Polish & Testing** | Bug fixes, UI refinement, performance | 2-3 days |

---

## **CONCLUSION**

Outing MVP is a focused, achievable product that delivers core value to its target users: a fun, personalized way to discover events that fit their personality and social comfort level.

By using local storage, custom components, and a clean architecture, we can launch quickly without backend complexity while maintaining the flexibility to scale post-MVP.

**Ready to build. Let's go!**

---

**Document Version:** 1.0  
**Last Updated:** December 11, 2025  
**Next Review:** Post-Phase 1 (Project Setup Complete)
