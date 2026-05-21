import AsyncStorage from "@react-native-async-storage/async-storage";

export const saveToken = async (token: string) => {
  await AsyncStorage.setItem("accessToken", token);
};

export const getToken = async () => {
  return await AsyncStorage.getItem("accessToken");
};

export const removeToken = async () => {
  await AsyncStorage.removeItem("accessToken");
};

export const saveRefreshToken = async (token: string) => {
  await AsyncStorage.setItem("refreshToken", token);
};

export const getRefreshToken = async () => {
  return await AsyncStorage.getItem("refreshToken");
};

export const removeRefreshToken = async () => {
  await AsyncStorage.removeItem("refreshToken");
};

export const saveUsername = async (username: string) => {
  await AsyncStorage.setItem("username", username);
};

export const getUsername = async () => {
  return await AsyncStorage.getItem("username");
};

export const removeUsername = async () => {
  await AsyncStorage.removeItem("username");
};
