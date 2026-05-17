import { api } from "./clients";

export const registerUser = async (username: string, password: string) => {
  const response = await api.post("/auth/users/", {
    username,
    password,
  });

  return response.data;
};

export const loginUser = async (username: string, password: string) => {
  const response = await api.post("/auth/jwt/create/", {
    username,
    password,
  });

  return response.data;
};
