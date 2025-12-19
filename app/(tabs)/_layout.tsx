import { Tabs, useRouter } from 'expo-router';
import { LayoutGrid, List, UtensilsCrossed, Calendar, User, Sparkles } from 'lucide-react-native';
import { View, Platform, TouchableOpacity } from 'react-native';

export default function TabLayout() {
  const router = useRouter();

  return (
    <View className="flex-1">
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            elevation: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderTopWidth: 1,
            borderTopColor: 'rgba(226, 232, 240, 0.6)',
            height: Platform.OS === 'ios' ? 90 : 70,
            paddingTop: 10,
            paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          },
          tabBarActiveTintColor: '#059669', // Emerald 600
          tabBarInactiveTintColor: '#94a3b8', // Slate 400
          tabBarShowLabel: true,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size, focused }) => (
              <LayoutGrid size={24} color={color} strokeWidth={focused ? 2.5 : 2} />
            ),
          }}
        />
        <Tabs.Screen
          name="inventory"
          options={{
            title: 'Stock',
            tabBarIcon: ({ color, size, focused }) => (
              <List size={24} color={color} strokeWidth={focused ? 2.5 : 2} />
            ),
          }}
        />
        <Tabs.Screen
          name="recipes"
          options={{
            title: '',
            tabBarIcon: ({ focused }) => (
              <View className={`w-14 h-14 rounded-full items-center justify-center -mt-6 shadow-lg ${focused ? 'bg-emerald-600 shadow-emerald-300' : 'bg-white border border-slate-100 shadow-slate-200'}`}>
                <UtensilsCrossed size={24} color={focused ? 'white' : '#94a3b8'} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="planner"
          options={{
            title: 'Plan',
            tabBarIcon: ({ color, size, focused }) => (
              <Calendar size={24} color={color} strokeWidth={focused ? 2.5 : 2} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Me',
            tabBarIcon: ({ color, size, focused }) => (
              <User size={24} color={color} strokeWidth={focused ? 2.5 : 2} />
            ),
          }}
        />
      </Tabs>

      {/* Floating Assistant Button */}
      <TouchableOpacity
        onPress={() => router.push('/chat')}
        className="absolute bottom-24 right-5 w-14 h-14 bg-slate-900 rounded-full shadow-xl shadow-slate-400/40 items-center justify-center z-50 active:scale-95"
      >
        <Sparkles size={24} color="#34d399" fill="#34d399" />
      </TouchableOpacity>
    </View>
  );
}