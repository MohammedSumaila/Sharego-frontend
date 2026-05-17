import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { Redirect } from "expo-router";

import { isAuthenticated } from "../utils/auth";

export default function Index() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const auth = await isAuthenticated();

    setAuthenticated(auth);

    setLoading(false);
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (authenticated) {
    return <Redirect href={"/(tabs)" as any} />;
  }

  return <Redirect href={"/login" as any} />;
}