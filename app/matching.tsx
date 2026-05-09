import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export default function MatchingScreen() {
  const router = useRouter();

  const { destination, lat, lng } = useLocalSearchParams();

  useEffect(() => {
    // console.log("MATCHING RECEIVED:", destination, lat, lng); // 👈 DEBUG

    const timer = setTimeout(() => {
      router.replace({
        pathname: "/matches",
        params: {
          destination: destination as string,
          lat: lat as string,
          lng: lng as string,
        },
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#2563EB" />
      <Text style={styles.text}>Finding people going your way...</Text>
      <Text style={styles.subtext}>{destination}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "600",
  },
  subtext: {
    marginTop: 10,
    color: "#555",
  },
});
