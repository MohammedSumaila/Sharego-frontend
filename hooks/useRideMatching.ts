// hooks/useRideMatching.ts
import { useMemo } from "react";
import { Location, Rider } from "../types";
import { filterNearbyRiders } from "../utils/matching";

interface UseRideMatchingProps {
  userLocation: Location;
  userDestination: string;
  allRiders: Rider[];
  currentMembers: number;
  searchRadius?: number;
}

export function useRideMatching({
  userLocation,
  userDestination,
  allRiders,
  currentMembers,
  searchRadius,
}: UseRideMatchingProps) {
  const matchedRiders = useMemo(() => {
    if (!userDestination || !userLocation) return [];

    return filterNearbyRiders(
      userLocation,
      userDestination,
      allRiders,
      currentMembers,
      searchRadius,
    );
  }, [userLocation, userDestination, allRiders, currentMembers, searchRadius]);

  const topMatches = useMemo(() => {
    return matchedRiders.slice(0, 5); // Return top 5 matches
  }, [matchedRiders]);

  const averageMatchScore = useMemo(() => {
    if (matchedRiders.length === 0) return 0;
    const total = matchedRiders.reduce(
      (sum, match) => sum + match.matchPercentage,
      0,
    );
    return Math.round(total / matchedRiders.length);
  }, [matchedRiders]);

  return {
    matchedRiders,
    topMatches,
    averageMatchScore,
    totalMatches: matchedRiders.length,
  };
}
