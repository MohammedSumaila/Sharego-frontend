import React, { useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { useRouter } from "expo-router";

import { loginUser } from "../api/auth";
import { saveRefreshToken, saveToken, saveUsername } from "../utils/storage";

export default function LoginScreen() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const data = await loginUser(username, password);

      await saveToken(data.access);
      if (data.refresh) {
        await saveRefreshToken(data.refresh);
      }
      await saveUsername(username);

      Alert.alert("Success", "Logged in successfully");

      router.replace("/(tabs)");
    } catch (error: any) {
      const axiosError = error?.toJSON ? error.toJSON() : error;
      console.log("Login error:", axiosError);

      const message =
        error?.response?.data ||
        error?.message ||
        "Unable to connect to the authentication server.";

      Alert.alert(
        "Login Failed",
        typeof message === "string" ? message : JSON.stringify(message),
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Username"
        style={styles.input}
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 30,
  },

  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },

  button: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
