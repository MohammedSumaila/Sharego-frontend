// utils/matching.ts
import { RIDE_CONSTANTS } from "../constants";
import { Location, MatchResult, Rider } from "../types";
import { calculateDistance } from "./distance";

/**
 * Calculate match percentage based on multiple factors
 */
export function getMatchPercentage(
  userLocation: Location,
  userDestination: string,
  rider: Rider,
  currentMembers: number,
): number {
  let score = 0;

  // Destination similarity (40% weight)
  const destinationMatch =
    userDestination.toLowerCase().trim() ===
    rider.destination.toLowerCase().trim()
      ? 1
      : 0;
  score += destinationMatch * 40;

  // Proximity to user (35% weight)
  const distance = calculateDistance(userLocation, rider.location);
  const proximityScore = Math.max(
    0,
    1 - distance / RIDE_CONSTANTS.DEFAULT_SEARCH_RADIUS,
  );
  score += proximityScore * 35;

  // Capacity availability (25% weight)
  const capacityScore = Math.max(
    0,
    1 - currentMembers / RIDE_CONSTANTS.MAX_CAPACITY,
  );
  score += capacityScore * 25;

  return Math.round(Math.min(100, Math.max(0, score)));
}

/**
 * Calculate estimated savings for a potential match
 */
export function calculateEstimatedSavings(
  totalFare: number,
  currentMembers: number,
  newMembers: number,
): number {
  const soloFare = totalFare;
  const currentSplit =
    currentMembers > 0 ? totalFare / currentMembers : totalFare;
  const newSplit = totalFare / newMembers;

  return soloFare - newSplit;
}

/**
 * Estimate pickup time based on distance and average speed
 */
export function estimatePickupTime(distance: number): number {
  const { AVERAGE_SPEED } = RIDE_CONSTANTS;
  const timeInHours = distance / AVERAGE_SPEED;
  const timeInMinutes = timeInHours * 60;

  // Add some buffer time for traffic/parking
  return Math.ceil(timeInMinutes + 5);
}

/**
 * Filter riders by proximity and create match results
 */
export function filterNearbyRiders(
  userLocation: Location,
  userDestination: string,
  allRiders: Rider[],
  currentMembers: number,
  searchRadius: number = RIDE_CONSTANTS.DEFAULT_SEARCH_RADIUS,
): MatchResult[] {
  return allRiders
    .filter((rider) => {
      // Must be within search radius
      const withinRadius =
        calculateDistance(userLocation, rider.location) <= searchRadius;
      // Must have similar destination (exact match for now)
      const destinationMatch =
        rider.destination.toLowerCase().trim() ===
        userDestination.toLowerCase().trim();

      return withinRadius && destinationMatch;
    })
    .map((rider) => {
      const distance = calculateDistance(userLocation, rider.location);
      const matchPercentage = getMatchPercentage(
        userLocation,
        userDestination,
        rider,
        currentMembers,
      );

      // Estimate total fare (simplified)
      const estimatedDistance = 10; // This should be calculated from route
      const totalFare =
        RIDE_CONSTANTS.BASE_FARE +
        estimatedDistance * RIDE_CONSTANTS.PER_KM_RATE;
      const estimatedSavings = calculateEstimatedSavings(
        totalFare,
        currentMembers,
        currentMembers + 1,
      );
      const estimatedPickupTime = estimatePickupTime(distance);

      return {
        rider,
        matchPercentage,
        estimatedSavings,
        estimatedPickupTime,
        distance,
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage); // Sort by match percentage
}
