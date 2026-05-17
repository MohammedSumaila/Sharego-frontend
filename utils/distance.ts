// utils/distance.ts
import { Location } from "../types";

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(point1: Location, point2: Location): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(point2.latitude - point1.latitude);
  const dLon = toRadians(point2.longitude - point1.longitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(point1.latitude)) *
      Math.cos(toRadians(point2.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate midpoint between multiple locations
 */
export function calculateMidpoint(locations: Location[]): Location {
  if (locations.length === 0) {
    return { latitude: 5.6037, longitude: -0.187 }; // Default Accra coordinates
  }

  const totalLat = locations.reduce((sum, loc) => sum + loc.latitude, 0);
  const totalLng = locations.reduce((sum, loc) => sum + loc.longitude, 0);

  return {
    latitude: totalLat / locations.length,
    longitude: totalLng / locations.length,
  };
}

/**
 * Check if a location is within a certain radius from a center point
 */
export function isWithinRadius(
  center: Location,
  point: Location,
  radiusKm: number,
): boolean {
  const distance = calculateDistance(center, point);
  return distance <= radiusKm;
}
