import "react-native-gesture-handler";

import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { RideProvider } from "../context/RideContext";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <RideProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </RideProvider>
    </GestureHandlerRootView>
  );
}
