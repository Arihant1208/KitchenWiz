import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-slate-100">
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen 
            name="chat" 
            options={{ 
              presentation: 'modal',
              animation: 'slide_from_bottom',
              headerShown: false 
            }} 
          />
        </Stack>
      </View>
    </SafeAreaProvider>
  );
}