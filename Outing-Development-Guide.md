# OUTING APP - COMPLETE DEVELOPMENT GUIDE
## From Concept to MVP Launch

**Document Version:** 1.0  
**Date:** December 11, 2025  
**For:** Ramen (Abdurrahman Alsharef)  
**Status:** Ready for Development in Cursor  

---

## **TABLE OF CONTENTS**

1. Core Principle (Your Vision)
2. Implementation Strategy
3. Project Files Overview
4. Development Workflow
5. Testing Checklist
6. Deployment Guide

---

## **1. CORE PRINCIPLE**

### Your App in One Paragraph

**Outing** is a Tinder-style event discovery platform that combines intuitive swiping mechanics with personality-aware filtering. Users (ages 18-35) browse events by swiping left to pass or right to save, with real-time visibility of who's attending. It's designed for introverts like Angelina (who want to see event vibes before committing) and extroverts like Cody (who want to discover and connect socially). 

**The Magic:** You're not just discovering events—you're discovering the right events for YOUR personality and social comfort level.

**MVP Scope:** Swipe discovery, event saving, reminders, friend connections, and user-created events. No backend, no real auth—just localStorage and JSON.

---

## **2. IMPLEMENTATION STRATEGY**

### Phase Breakdown

```
Phase 1 (Days 1-2): PROJECT SETUP
├─ Initialize Expo + TypeScript
├─ Create folder structure
├─ Define all interfaces & types
├─ Set up storage utilities
└─ Verify zero build errors

Phase 2 (Days 3-4): GLOBAL STATE
├─ Create AppContext + reducer
├─ Implement all hooks (useAuth, useEvents, etc.)
├─ Test context initialization
└─ Verify storage works

Phase 3 (Days 5-6): NAVIGATION & AUTH
├─ Root navigator (Splash → Onboarding → App)
├─ SplashScreen (session check)
├─ OnboardingScreen (sign up/sign in)
└─ Test navigation flows

Phase 4 (Days 7-9): DISCOVER (CORE FEATURE)
├─ EventCard component
├─ EventCardSwipeable (with gestures)
├─ EventDetailsModal
├─ Category filters
├─ Test swipe mechanics

Phase 5 (Days 10-11): LIKED & FRIENDS
├─ LikedScreen (grid + sorting)
├─ FriendsScreen (list + add)
├─ Modals for friend add
└─ Test all interactions

Phase 6 (Days 12-13): PROFILE & EVENT CREATION
├─ ProfileScreen (user info + settings)
├─ EditProfileModal
├─ CreateEventModal (form)
├─ Reminders (SetReminderModal)
└─ Test creation & editing

Phase 7 (Days 14-15): POLISH & TESTING
├─ UI refinement (colors, spacing)
├─ Bug fixes
├─ Performance optimization
├─ Full manual testing
└─ Ready for demo/launch
```

### Key Decisions

| Decision | Why | Benefit |
|----------|-----|---------|
| **Expo, not React Native CLI** | Faster setup, built-in features | Launch faster, less config |
| **TypeScript throughout** | Type safety | Fewer bugs, better DX |
| **Context API + useReducer** | Lightweight, predictable | No Redux complexity |
| **AsyncStorage + JSON** | No backend needed | Fast MVP, easy to test |
| **Custom components only** | Full control, no bloat | Lightweight, branded |
| **Animated API** | Native performance | Smooth 60 FPS swipes |

---

## **3. PROJECT FILES OVERVIEW**

### Files You've Received

1. **Outing-PRD-MVP.md** (15+ pages)
   - Complete product spec
   - User personas (Angelina, Cody)
   - Feature breakdown
   - Data models & schema
   - Design guidelines

2. **Outing-Cursor-Prompts.md** (8 sequential prompts)
   - Prompt 1: Project init + TypeScript
   - Prompt 2: Global state + hooks
   - Prompt 3: Navigation + Onboarding
   - Prompt 4: Discover + Swipeable cards
   - Prompt 5: Liked screen
   - Prompt 6: Friends screen
   - Prompt 7: Profile + Event creation
   - Prompt 8: Reminders + Polish

### What Cursor Will Generate

✅ **All React components** (~15 files)
✅ **All hooks** (useAuth, useEvents, useFriends, useStorage, useSwipe)
✅ **AppContext + reducer** (global state management)
✅ **Navigation setup** (RootNavigator + TabNavigator)
✅ **Storage utilities** (AsyncStorage wrapper)
✅ **Validation & helpers** (date formatting, validation)
✅ **Styling** (brand colors, responsive layouts)
✅ **TypeScript interfaces** (full type safety)

### Final Structure

```
outing-app/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx           (tab navigator)
│   │   ├── discover.tsx          (main swipe screen)
│   │   ├── liked.tsx             (saved events grid)
│   │   ├── friends.tsx           (friend list)
│   │   └── profile.tsx           (user profile)
│   ├── screens/
│   │   ├── _layout.tsx           (root navigator)
│   │   ├── SplashScreen.tsx      (session check)
│   │   └── OnboardingScreen.tsx  (auth forms)
│   ├── components/               (15+ reusable components)
│   ├── context/                  (global state)
│   ├── hooks/                    (custom hooks)
│   ├── utils/                    (storage, constants, helpers)
│   ├── types/                    (TypeScript interfaces)
│   ├── data/                     (mock events JSON)
│   ├── styles/                   (theme)
│   ├── App.tsx                   (root component)
│   └── app.json                  (Expo config)
├── package.json
├── tsconfig.json
└── README.md
```

---

## **4. DEVELOPMENT WORKFLOW**

### Step-by-Step Process

#### **Step 1: Prepare Your Environment**

```bash
# Install Node & npm (if not already done)
node --version  # Should be 16+
npm --version

# Create project (you do this in terminal, NOT in Cursor)
npx create-expo-app@latest outing-app --template
cd outing-app

# Verify it works
npx expo start
# Scan QR code with Expo Go app
# You should see a blank white screen
```

#### **Step 2: Open in Cursor**

```bash
# In same terminal
code .  # Opens current folder in VS Code or other editor
```

#### **Step 3: Use Cursor Composer for Prompts**

1. Open Cursor IDE
2. Use **Composer** (Cmd+I on Mac, Ctrl+I on Windows)
3. Copy **Prompt 1** from `Outing-Cursor-Prompts.md`
4. Paste into Composer
5. Let Cursor generate all files
6. Review the output, click "Accept" when satisfied
7. Save files

#### **Step 4: Iterate Through Prompts**

```
Prompt 1: Setup ✓ → verify `expo start` works
Prompt 2: State ✓ → verify no console errors
Prompt 3: Auth ✓ → test sign up/sign in forms
Prompt 4: Discover ✓ → test swipe mechanics
Prompt 5: Liked ✓ → test grid + sorting
Prompt 6: Friends ✓ → test friend add/remove
Prompt 7: Profile ✓ → test event creation
Prompt 8: Polish ✓ → final refinement + launch
```

#### **Step 5: Test as You Go**

After each prompt:
```bash
npx expo start
# Scan QR code
# Test the new feature
# Check for console errors
# If errors: Go back to Cursor, ask it to fix
```

#### **Step 6: Push to Git (Optional)**

```bash
git init
git add .
git commit -m "Outing MVP - [Phase name]"
git branch -M main
git remote add origin https://github.com/yourusername/outing-app.git
git push -u origin main
```

---

## **5. TESTING CHECKLIST**

### Phase 1: Setup
- [ ] `npx expo start` runs without errors
- [ ] Blank screen appears in Expo Go
- [ ] All folders created
- [ ] No TypeScript errors in editor

### Phase 2: State Management
- [ ] `expo start` still works
- [ ] AppContext initializes (seed data loads)
- [ ] No console errors on startup

### Phase 3: Navigation
- [ ] App opens to OnboardingScreen (no session)
- [ ] Sign up form renders
- [ ] Sign in form renders
- [ ] Can switch between forms
- [ ] Form inputs work

### Phase 4: Authentication
- [ ] Sign up creates user + saves to storage
- [ ] Sign in with correct credentials works
- [ ] Invalid credentials show error
- [ ] After login, redirects to Discover tab
- [ ] Logout clears session
- [ ] Session persists after app restart

### Phase 5: Discover Screen
- [ ] Event cards display with image, title, details
- [ ] Can swipe right (card exits + next card loads)
- [ ] Can swipe left (card exits + next card loads)
- [ ] Swipe buttons (❤️ / ✕) work
- [ ] Tap card opens details modal
- [ ] Category filters work (All, Music, Food, etc.)
- [ ] Empty state displays after all swiped

### Phase 6: Liked Screen
- [ ] Liked events display in grid
- [ ] Sorting works (recently, date, category)
- [ ] Tap event opens details modal
- [ ] Can unlike from modal
- [ ] Can unlike from swipe
- [ ] Empty state when no likes

### Phase 7: Friends Screen
- [ ] Friends list displays
- [ ] Add friend button works
- [ ] Can search/select user to add
- [ ] Friend added, appears in list
- [ ] Can remove friend
- [ ] Empty state when no friends

### Phase 8: Profile Screen
- [ ] User info displays (name, age, location, bio)
- [ ] Stats show (events liked, friends, events created)
- [ ] Edit profile opens modal
- [ ] Can update profile fields
- [ ] Create event button opens modal
- [ ] Can create event with validation
- [ ] My events list shows created events
- [ ] Logout works

### Phase 9: Reminders
- [ ] Set reminder opens modal
- [ ] Can select reminder time
- [ ] Reminder saves to user
- [ ] Multiple reminders per event allowed (or blocked)
- [ ] Notification fires at correct time (test if possible)

### Phase 10: Full Flow Test
- [ ] New user sign up → gets random password
- [ ] Discover → swipe → save event
- [ ] Liked → view saved event
- [ ] Friends → add user as friend
- [ ] Profile → edit profile → create event
- [ ] New event visible in Discover
- [ ] Logout → re-login → data persists

---

## **6. DEPLOYMENT GUIDE**

### Option A: Expo Go (Quick Test)

```bash
npx expo start
# Scan QR code with Expo Go app
# Test on real device
```

### Option B: Standalone APK/IPA (Sharing)

```bash
# Prerequisites
eas login  # Log in to Expo

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Download from Expo Dashboard
# Share with testers
```

### Option C: Submit to App Stores (Future)

```bash
# iOS
eas build --platform ios --auto-submit

# Android  
eas build --platform android --auto-submit

# Then submit to App Store/Play Store via their dashboards
```

---

## **EXTERNAL RESOURCES YOU MUST PROVIDE**

### Event Images
- Source: Unsplash, Pexels, or your own
- Format: HTTPS URLs
- Use in `initialEvents.json`
- Example: `"https://images.unsplash.com/photo-1514525253161-7a46d19cd819"`

### Optional: EventBrite API
- If using real events instead of mock data
- Get key: https://www.eventbriteapi.com/
- Replace mock events with API calls in `useEvents.ts`

### Expo Account
- Sign up: https://expo.dev
- Required for: Building, deploying, push notifications

### Test Devices
- iPhone Simulator (Mac only)
- Android Emulator (requires Android Studio)
- Physical iPhone/Android device (Expo Go app)

---

## **BRAND GUIDELINES**

### Colors (Use Exactly)
```
Primary Green: #63906a (trust, action)
Brown: #715236 (warmth, secondary)
Cream: #e9e6dd (background)
Dark Brown: #3a2a1a (text)
Gray: #999999 (secondary text)
Error: #c0152f (warnings/destructive)
Success: #4caf50 (confirmations)
```

### Typography
```
Headings: System font, 600 weight
Body: System font, 400 weight
Sizes: H1=28px, H2=22px, H3=18px, Body=16px, Caption=14px
```

### Spacing (Use Consistently)
```
XS=8px, SM=12px, MD=16px, LG=24px, XL=32px
```

### Icons
- Emojis for MVP (❤️, ✕, 🔔, 📍, 🕐, 💰)
- Upgrade to react-native-vector-icons (Feather) post-MVP

---

## **TROUBLESHOOTING**

### "expo start" fails
```
Solution:
1. rm -rf node_modules package-lock.json
2. npm install
3. npx expo start --clear
```

### TypeScript errors after Cursor generates code
```
Solution:
1. Check that all imports match file names (case-sensitive)
2. Verify types are exported from app/types/index.ts
3. Run: npx tsc --noEmit (to see all errors)
4. Ask Cursor to fix specific errors
```

### Swipe animation is choppy
```
Solution:
1. Ensure useNativeDriver: true on all Animated.timing/spring
2. Reduce shadow effects on cards
3. Test on actual device (simulator can be slow)
```

### AsyncStorage not persisting
```
Solution:
1. Check STORAGE_KEYS constants match across files
2. Verify JSON.stringify/parse in storage.ts
3. Test manually: AsyncStorage.getItem('key') in debugger
```

### Friends not showing as mutual
```
Solution:
1. Verify addFriend adds bidirectionally (both users' friendIds)
2. Check useFriends hook filters correctly
3. Manually inspect allUsers array in DevTools
```

---

## **PERFORMANCE OPTIMIZATION TIPS**

1. **Swipe Cards:** Use `useCallback` to memoize swipe handlers
2. **Lists:** Implement `useMemo` for filtered event arrays
3. **Images:** Use smaller, optimized images (JPG not PNG)
4. **Storage:** Batch updates (don't save after every like)
5. **Navigation:** Use `screenOptions` to prevent re-renders

---

## **POST-MVP FEATURES (Phase 2)**

Once MVP launches, consider:

✅ Real backend (Firebase or custom Node)  
✅ User authentication (OAuth, email verification)  
✅ AI recommendations (TensorFlow Lite for on-device ML)  
✅ Maps view (React Native Maps)  
✅ In-app messaging (Firestore or Socket.io)  
✅ Event reviews & ratings (5-star system)  
✅ User search (full-text search)  
✅ Push notifications (Expo Notifications to backend)  
✅ Analytics (Mixpanel, Amplitude)  
✅ Payment processing (Stripe for ticketed events)  

---

## **KEY SUCCESS FACTORS**

1. **Follow Prompts Sequentially** → Don't skip ahead
2. **Test After Each Prompt** → Catch issues early
3. **Use Brand Colors Consistently** → Maintain visual coherence
4. **Keep Data in JSON** → MVP doesn't need backend
5. **Leverage Cursor's Capabilities** → Let it generate everything possible
6. **Provide Real Mock Data** → 15+ diverse events, 5+ diverse users
7. **Test on Real Device** → Simulator can hide issues
8. **Document Edge Cases** → Help users understand limitations

---

## **FINAL CHECKLIST BEFORE LAUNCH**

- [ ] All Prompts 1-8 completed
- [ ] Zero TypeScript errors
- [ ] App launches to Onboarding (no session)
- [ ] Full happy path tested (sign up → swipe → save → create event)
- [ ] All screens have brand colors applied
- [ ] Mock data has 15+ events, 5+ users
- [ ] Images load correctly
- [ ] Reminders functional
- [ ] Logout works + clears session
- [ ] Session persists on app restart
- [ ] No console errors in development mode
- [ ] Smooth 60 FPS swipe animations
- [ ] All buttons are functional
- [ ] Empty states display correctly
- [ ] Validation shows error messages
- [ ] App icon/splash screen updated (optional)
- [ ] README.md created
- [ ] Code commented (brief, where needed)

---

## **ESTIMATED TIMELINE**

| Phase | Duration | Cumulative |
|-------|----------|-----------|
| Phase 1: Setup | 1-2 days | 1-2 days |
| Phase 2: State | 1-2 days | 2-4 days |
| Phase 3: Navigation | 1 day | 3-5 days |
| Phase 4: Discover | 2-3 days | 5-8 days |
| Phase 5: Liked & Friends | 2 days | 7-10 days |
| Phase 6: Profile & Creation | 2 days | 9-12 days |
| Phase 7: Reminders | 1 day | 10-13 days |
| Phase 8: Polish & Testing | 2-3 days | 12-16 days |

**Total MVP: 2-3 weeks of focused development**

---

## **YOU'RE READY TO START**

1. **Copy** the brand colors, user personas, and feature specs from the PRD
2. **Open** Cursor IDE
3. **Create** your Expo project (command in Step 1)
4. **Copy** Prompt 1 from `Outing-Cursor-Prompts.md` into Cursor Composer
5. **Generate** and review the output
6. **Test** by running `expo start`
7. **Iterate** through Prompts 2-8

---

**You've got this. The PRD is complete, the prompts are ready, and Cursor will handle the heavy lifting. Focus on testing, feedback, and refinement. Ship fast!**

**—Your Development Guide**

