// types/index.ts
export interface Location {
  latitude: number;
  longitude: number;
}

export interface Rider {
  id: string;
  name: string;
  destination: string;
  location: Location;
  status: string;
  avatar?: string;
  rideId?: number;
}

export interface Ride {
  id: string;
  destination: string;
  members: {
    id: number;
    username: string;
  }[];
  capacity: number;
  status: string;
  meetupPoint?: Location;
  createdAt: Date;
  expiresAt: Date;
  backendRideId?: number;
  creatorUsername?: string;
  pickupLatitude?: number;
  pickupLongitude?: number;
  destinationLatitude?: number;
  destinationLongitude?: number;
}

export interface MatchResult {
  rider: Rider;
  matchPercentage: number;
  estimatedSavings: number;
  estimatedPickupTime: number; // in minutes
  distance: number; // in km
  rideId?: number;
  capacity?: number;
  status?: string;
  pickupLatitude?: number;
  pickupLongitude?: number;
  destinationLatitude?: number;
  destinationLongitude?: number;
}

export interface VehicleLocation {
  latitude: number;
  longitude: number;
}

export interface RiderLocation {
  name: string;
  latitude: number;
  longitude: number;
  status: string;
}

export interface RideEfficiency {
  totalDistanceSaved: number; // km
  estimatedFuelSavings: number; // liters
  estimatedCarbonReduction: number; // kg CO2
}

export type RideStatus =
  | "waiting"
  | "meeting_up"
  | "trip_started"
  | "all_arrived"
  | "trip_completed"
  | "expired";
