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

/**
 * Mock geocoding: Convert destination text to coordinates
 * Maps common Accra locations to coordinates
 * TODO: Replace with real geocoding API (Google Places, etc)
 */
export function geocodeDestination(destinationText: string): Location | null {
  // Normalize input
  const normalized = destinationText.toLowerCase().trim();

  // Common Accra locations
  const locationMap: Record<string, Location> = {
    // Downtown
    osu: { latitude: 5.6167, longitude: -0.1833 },
    "osu/oxford street": { latitude: 5.6167, longitude: -0.1833 },
    "oxford street": { latitude: 5.6167, longitude: -0.1833 },

    // North
    "east legon": { latitude: 5.6484, longitude: -0.1677 },
    "east legon hills": { latitude: 5.6484, longitude: -0.1677 },
    "north ridge": { latitude: 5.6417, longitude: -0.193 },

    // South
    labadi: { latitude: 5.5367, longitude: -0.1533 },
    "labadi beach": { latitude: 5.5367, longitude: -0.1533 },
    "accra mall": { latitude: 5.5633, longitude: -0.1967 },

    // West
    "roman ridge": { latitude: 5.6117, longitude: -0.227 },
    ridge: { latitude: 5.6117, longitude: -0.227 },
    "west ridge": { latitude: 5.6117, longitude: -0.227 },
    dzorwulu: { latitude: 5.5933, longitude: -0.1917 },

    // Central
    "accra central": { latitude: 5.5486, longitude: -0.211 },
    "central station": { latitude: 5.5486, longitude: -0.211 },

    // Airport area
    airport: { latitude: 5.605, longitude: -0.1667 },
    "kotoka international": { latitude: 5.605, longitude: -0.1667 },

    // Business districts
    "business district": { latitude: 5.5533, longitude: -0.2067 },
    "marina mall": { latitude: 5.5533, longitude: -0.2067 },

    // Default fallback to city center
    accra: { latitude: 5.5486, longitude: -0.211 },
  };

  // Check for exact matches first
  if (locationMap[normalized]) {
    return locationMap[normalized];
  }

  // Check for partial matches
  for (const [key, coord] of Object.entries(locationMap)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return coord;
    }
  }

  // No match found - return null to indicate failed geocoding
  return null;
}
