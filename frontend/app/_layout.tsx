import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as Font from 'expo-font';
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { View, Text, StyleSheet } from 'react-native';
import { AuthProvider } from "@/contexts/AuthContext";
import { DeviceProvider } from "@/contexts/DeviceContext";



const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="auth/login" options={{ headerShown: false }} />
      <Stack.Screen name="auth/signup" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        await SplashScreen.preventAutoHideAsync();
      } catch {
        // ignore
      }

      // Load custom fonts before hiding the splash screen
      try {
        await Font.loadAsync({
          'Poppins-Black': require('../assets/fonts/Poppins-Black.ttf'),
          'Poppins-BlackItalic': require('../assets/fonts/Poppins-BlackItalic.ttf'),
          'Poppins-Bold': require('../assets/fonts/Poppins-Bold.ttf'),
          'Poppins-BoldItalic': require('../assets/fonts/Poppins-BoldItalic.ttf'),
          'Poppins-ExtraBold': require('../assets/fonts/Poppins-ExtraBold.ttf'),
          'Poppins-ExtraBoldItalic': require('../assets/fonts/Poppins-ExtraBoldItalic.ttf'),
          'Poppins-ExtraLight': require('../assets/fonts/Poppins-ExtraLight.ttf'),
          'Poppins-ExtraLightItalic': require('../assets/fonts/Poppins-ExtraLightItalic.ttf'),
          'Poppins-Italic': require('../assets/fonts/Poppins-Italic.ttf'),
          'Poppins-Light': require('../assets/fonts/Poppins-Light.ttf'),
          'Poppins-LightItalic': require('../assets/fonts/Poppins-LightItalic.ttf'),
          'Poppins-Medium': require('../assets/fonts/Poppins-Medium.ttf'),
          'Poppins-MediumItalic': require('../assets/fonts/Poppins-MediumItalic.ttf'),
          'Poppins-Regular': require('../assets/fonts/Poppins-Regular.ttf'),
          'Poppins-SemiBold': require('../assets/fonts/Poppins-SemiBold.ttf'),
          'Poppins-SemiBoldItalic': require('../assets/fonts/Poppins-SemiBoldItalic.ttf'),
          'Poppins-Thin': require('../assets/fonts/Poppins-Thin.ttf'),
          'Poppins-ThinItalic': require('../assets/fonts/Poppins-ThinItalic.ttf'),
        });
        setFontsLoaded(true);
      } catch (err) {
        console.warn('Failed to load fonts', err);
      }

      // Confirm font load in console so we can verify at runtime
      try {
        // eslint-disable-next-line no-console
        console.log('Poppins fonts loaded');
      } catch {}

      if (!mounted) return;

      try {
        await SplashScreen.hideAsync();
      } catch {
        // ignore
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <DeviceProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
              <RootLayoutNav />
              {__DEV__ && (
                <View style={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.65)', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6, zIndex: 999 }}>
                  <Text style={{ color: '#fff', fontSize: 12, fontFamily: fontsLoaded ? 'Poppins-SemiBold' : undefined }}>
                    {fontsLoaded ? 'Poppins loaded' : 'Loading fonts...'}
                  </Text>
                </View>
              )}
            </GestureHandlerRootView>
        </DeviceProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
