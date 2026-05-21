import { api } from "./clients";

export const fetchRides = async () => {
  const response = await api.get("/api/rides/");

  return response.data;
};

export const createRideApi = async (
  destination: string,
  pickupLatitude: number,
  pickupLongitude: number,
) => {
  const response = await api.post("/api/rides/", {
    destination,
    pickup_latitude: pickupLatitude,
    pickup_longitude: pickupLongitude,
  });

  return response.data;
};

export const joinRideApi = async (rideId: number) => {
  const response = await api.post(`/api/rides/${rideId}/join/`);
  return response.data;
};

export const confirmRideApi = async (rideId: number) => {
  const response = await api.post(`/api/rides/${rideId}/confirm/`);
  return response.data;
};

export const startRideApi = async (rideId: number) => {
  const response = await api.post(`/api/rides/${rideId}/start/`);
  return response.data;
};

export const completeRideApi = async (rideId: number) => {
  const response = await api.post(`/api/rides/${rideId}/complete/`);
  return response.data;
};

export const cancelRideApi = async (rideId: number) => {
  const response = await api.post(`/api/rides/${rideId}/cancel/`);
  return response.data;
};