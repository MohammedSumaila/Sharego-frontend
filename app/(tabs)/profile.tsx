import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";



export default function ProfileScreen() {
  const router = useRouter();

  const logout = async () => {
    await AsyncStorage.removeItem("accessToken");

    router.replace("/login" as any);
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>S</Text>
      </View>

      <Text style={styles.name}>Sumaila</Text>

      <Text style={styles.email}>sumaila@example.com</Text>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>24</Text>
          <Text>Rides</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>₵120</Text>
          <Text>Saved</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Edit Profile</Text>
      </TouchableOpacity>

      {/* <TouchableOpacity style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity> */}

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={logout}
      >
        <Text style={{ color: "#fff" }}>Logout</Text>
      </TouchableOpacity>
    </View>
  );

 
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingTop: 80,
    paddingHorizontal: 20,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "bold",
  },

  name: {
    marginTop: 20,
    fontSize: 28,
    fontWeight: "bold",
  },

  email: {
    marginTop: 5,
    color: "#64748B",
  },

  statsRow: {
    flexDirection: "row",
    marginTop: 30,
  },

  statCard: {
    backgroundColor: "#fff",
    width: 140,
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    marginHorizontal: 10,
  },

  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2563EB",
  },

  button: {
    marginTop: 40,
    backgroundColor: "#2563EB",
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 14,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  // logoutBtn: {
  //   marginTop: 20,
  // },

  logoutText: {
    color: "#DC2626",
    fontWeight: "bold",
  },
  logoutBtn: {
  marginTop: 20,
  backgroundColor: "#DC2626",
  padding: 15,
  borderRadius: 12,
  alignItems: "center",
},
});
