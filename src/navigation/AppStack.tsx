import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import Home from '../screens/Home'
import Collection from '../screens/Collection';

import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from "react-native-vector-icons/Feather"
import { RFValue } from 'react-native-responsive-fontsize';
import Login from '../screens/Login';
import ViewFile, { InstaMediaProps } from '../screens/ViewFile';

// Tab screens ke liye type
export type TabParamList = {
    Home: undefined,
    Collection: undefined,
}

// Stack screens ke liye type
export type RootStackParamAppList = {
    Tabs: undefined,
    Login: undefined,
    ViewMedia: {
        media: InstaMediaProps;
    }
}

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamAppList>();

function TabNavigator() {
    return (
        <Tab.Navigator screenOptions={{

            tabBarActiveTintColor: "#f56040",
            tabBarInactiveTintColor: "#999",
            tabBarStyle: {
                height: 60,
                paddingBottom: 6,
            },
            tabBarLabelStyle: {
                fontSize: RFValue(12),
                fontWeight: "600"
            },
            tabBarHideOnKeyboard: true,
            headerTitleAlign: 'center',
            headerShown: false
        }}>
            <Tab.Screen
                name="Home"
                component={Home}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home" size={size} color={color} />
                    ),
                }}
            />

            <Tab.Screen
                name="Collection"
                component={Collection}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Feather name="download" size={size} color={color} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}

const AppStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs" component={TabNavigator} />
            <Stack.Screen name='Login' component={Login} />
            <Stack.Screen name='ViewMedia' component={ViewFile} />
        </Stack.Navigator>
    );
}

export default AppStack