import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';
import DiscoverScreen from './discover';
import LikedScreen from './liked';
import FriendsScreen from './friends';
import ProfileScreen from './profile';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.PRIMARY_GREEN,
        tabBarInactiveTintColor: theme.colors.GRAY,
        tabBarStyle: {
          backgroundColor: theme.colors.WHITE,
          borderTopColor: theme.colors.CREAM,
        },
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{
          tabBarLabel: 'Discover',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'compass' : 'compass-outline'}
              size={24}
              color={focused ? theme.colors.PRIMARY_GREEN : theme.colors.GRAY}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Liked"
        component={LikedScreen}
        options={{
          tabBarLabel: 'Liked',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'heart' : 'heart-outline'}
              size={24}
              color={focused ? theme.colors.PRIMARY_GREEN : theme.colors.GRAY}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Friends"
        component={FriendsScreen}
        options={{
          tabBarLabel: 'Friends',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'people' : 'people-outline'}
              size={24}
              color={focused ? theme.colors.PRIMARY_GREEN : theme.colors.GRAY}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={24}
              color={focused ? theme.colors.PRIMARY_GREEN : theme.colors.GRAY}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
