// utils/efficiency.ts
import { RIDE_CONSTANTS } from "../constants";
import { RideEfficiency } from "../types";

/**
 * Calculate ride efficiency metrics
 */
export function calculateRideEfficiency(
  totalDistance: number,
  memberCount: number,
): RideEfficiency {
  // Distance saved = total distance * (members - 1) since others would have traveled alone
  const totalDistanceSaved = totalDistance * (memberCount - 1);

  // Fuel savings based on consumption rate
  const estimatedFuelSavings =
    totalDistanceSaved * RIDE_CONSTANTS.FUEL_CONSUMPTION_RATE;

  // Carbon reduction based on emission rate
  const estimatedCarbonReduction =
    totalDistanceSaved * RIDE_CONSTANTS.CARBON_EMISSION_RATE;

  return {
    totalDistanceSaved: Math.round(totalDistanceSaved * 10) / 10, // Round to 1 decimal
    estimatedFuelSavings: Math.round(estimatedFuelSavings * 10) / 10,
    estimatedCarbonReduction: Math.round(estimatedCarbonReduction * 10) / 10,
  };
}

/**
 * Calculate fare based on distance
 */
export function calculateFare(distance: number): number {
  return RIDE_CONSTANTS.BASE_FARE + distance * RIDE_CONSTANTS.PER_KM_RATE;
}

/**
 * Calculate split fare for each member
 */
export function calculateSplitFare(
  totalFare: number,
  memberCount: number,
): number {
  return totalFare / memberCount;
}

/**
 * Calculate total savings for the group
 */
export function calculateTotalSavings(
  totalFare: number,
  memberCount: number,
): number {
  const soloFare = totalFare;
  const splitFare = calculateSplitFare(totalFare, memberCount);
  return soloFare - splitFare;
}
