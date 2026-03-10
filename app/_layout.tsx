import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.6 }}>
      {emoji}
    </Text>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarPosition: 'top',
            tabBarStyle: {
              backgroundColor: '#0d2b3e',
              borderTopWidth: 0,
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(255,255,255,0.1)',
            },
            tabBarActiveTintColor: '#27ae60',
            tabBarInactiveTintColor: 'rgba(255,255,255,0.5)',
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '600',
            },
            tabBarIndicatorStyle: {
              backgroundColor: '#27ae60',
              height: 2,
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Alle duas',
              tabBarIcon: ({ focused }) => (
                <TabIcon emoji="📖" focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="search"
            options={{
              title: 'Søg',
              tabBarIcon: ({ focused }) => (
                <TabIcon emoji="🔍" focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="favorites"
            options={{
              title: 'Favoritter',
              tabBarIcon: ({ focused }) => (
                <TabIcon emoji="★" focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="add"
            options={{
              title: 'Tilføj',
              tabBarIcon: ({ focused }) => (
                <TabIcon emoji="➕" focused={focused} />
              ),
            }}
          />
        </Tabs>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
