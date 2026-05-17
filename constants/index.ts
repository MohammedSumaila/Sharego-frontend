// constants/index.ts
export const RIDE_CONSTANTS = {
  MAX_CAPACITY: 4,
  DEFAULT_SEARCH_RADIUS: 5, // km
  MATCHING_TIMEOUT: 180, // seconds (3 minutes)
  BASE_FARE: 20,
  PER_KM_RATE: 2,
  FUEL_CONSUMPTION_RATE: 0.08, // liters per km
  CARBON_EMISSION_RATE: 0.12, // kg CO2 per km
  AVERAGE_SPEED: 30, // km/h
} as const;

export const RIDE_STATUSES = {
  WAITING: "waiting",
  MEETING_UP: "meeting_up",
  TRIP_STARTED: "trip_started",
  ALL_ARRIVED: "all_arrived",
  TRIP_COMPLETED: "trip_completed",
  EXPIRED: "expired",
} as const;

export const MOCK_RIDERS: Array<{
  id: string;
  name: string;
  destination: string;
  lat: number;
  lng: number;
}> = [
  { id: "1", name: "Kwame", destination: "East Legon", lat: 5.67, lng: -0.17 },
  { id: "2", name: "Ama", destination: "Airport", lat: 5.6, lng: -0.19 },
  { id: "3", name: "Kojo", destination: "East Legon", lat: 5.66, lng: -0.18 },
  { id: "4", name: "Nana", destination: "East Legon", lat: 5.68, lng: -0.16 },
  { id: "5", name: "Akua", destination: "Airport", lat: 5.59, lng: -0.2 },
  { id: "6", name: "Yaw", destination: "East Legon", lat: 5.65, lng: -0.19 },
];

export const FAKE_RIDERS = ["Yaw", "Akosua", "Fiifi", "Abena", "Kofi", "Esi"];
