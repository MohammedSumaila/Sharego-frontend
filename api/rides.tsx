import { api } from "./clients";

export interface RideMatchResponse {
  id: number;
  destination: string;
  pickup_latitude: number;
  pickup_longitude: number;
  destination_latitude?: number;
  destination_longitude?: number;
  match_score: number;
  estimated_savings: number;
  estimated_pickup_time: number;
  distance_to_pickup: number;
  capacity: number;
  status: string;
  creator_username: string;
  members: { id: number; username: string; joined_at?: string }[];
}

export const fetchRides = async () => {
  const response = await api.get("/api/rides/");

  return response.data;
};

export const matchRidesApi = async (
  pickupLatitude: number,
  pickupLongitude: number,
  destinationLatitude: number,
  destinationLongitude: number,
  departureTime?: string,
  radius?: number,
  requiredSeats?: number,
) => {
  const response = await api.get<RideMatchResponse[]>("/api/rides/match/", {
    params: {
      pickup_lat: pickupLatitude,
      pickup_lng: pickupLongitude,
      destination_lat: destinationLatitude,
      destination_lng: destinationLongitude,
      departure_time: departureTime,
      radius,
      required_seats: requiredSeats,
    },
  });

  const rawMatches: RideMatchResponse[] = Array.isArray(response.data)
    ? (response.data as RideMatchResponse[])
    : Array.isArray((response.data as any)?.results)
      ? ((response.data as any).results as RideMatchResponse[])
      : Array.isArray((response.data as any)?.data)
        ? ((response.data as any).data as RideMatchResponse[])
        : [];

  return rawMatches.map((ride: RideMatchResponse) => ({
    rider: {
      id: ride.id.toString(),
      rideId: ride.id,
      name: ride.creator_username || "Ride",
      destination: ride.destination,
      location: {
        latitude: ride.pickup_latitude,
        longitude: ride.pickup_longitude,
      },
      status: ride.status,
    },
    matchPercentage: ride.match_score,
    estimatedSavings: ride.estimated_savings,
    estimatedPickupTime: ride.estimated_pickup_time,
    distance: ride.distance_to_pickup,
    rideId: ride.id,
    capacity: ride.capacity,
    status: ride.status,
    pickupLatitude: ride.pickup_latitude,
    pickupLongitude: ride.pickup_longitude,
    destinationLatitude: ride.destination_latitude,
    destinationLongitude: ride.destination_longitude,
  }));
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

export const leaveRideApi = async (rideId: number) => {
  const response = await api.post(`/api/rides/${rideId}/leave/`);

  return response.data;
};

export const removeMemberApi = async (rideId: number, memberId: number) => {
  const response = await api.post(`/api/rides/${rideId}/remove-member/`, {
    member_id: memberId,
  });

  return response.data;
};
