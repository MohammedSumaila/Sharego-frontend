import { api } from "./clients";

export const fetchRides = async () => {
  const response = await api.get("/api/rides/");

  return response.data;
};

export const createRideApi = async (
  destination: string
) => {
  const response = await api.post("/api/rides/", {
    destination,
  });

  return response.data;
};

export const joinRideApi = async (
  rideId: number
) => {
  const response = await api.post(
    `/api/rides/${rideId}/join/`
  );

  return response.data;
};