// hooks/useRideMatching.ts
import { useEffect, useMemo, useState } from "react";
import { matchRidesApi } from "../api/rides";
import { Location, MatchResult, Rider } from "../types";
import { filterNearbyRiders } from "../utils/matching";

interface UseRideMatchingProps {
  userLocation: Location;
  destinationLat: number | null;
  destinationLng: number | null;
  allRiders?: Rider[];
  currentMembers: number;
  searchRadius?: number;
  searchVersion?: number;
}

export function useRideMatching({
  userLocation,
  destinationLat,
  destinationLng,
  allRiders,
  currentMembers,
  searchRadius,
  searchVersion = 0,
}: UseRideMatchingProps) {
  const [backendMatches, setBackendMatches] = useState<MatchResult[] | null>(
    null,
  );
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (
      searchVersion <= 0 ||
      destinationLat === null ||
      destinationLng === null ||
      !userLocation
    ) {
      return;
    }

    let active = true;
    const loadMatches = async () => {
      setLoadingMatches(true);
      setError(null);

      try {
        const results = await matchRidesApi(
          userLocation.latitude,
          userLocation.longitude,
          destinationLat,
          destinationLng,
          undefined,
          searchRadius,
          1,
        );

        if (!active) return;
        setBackendMatches(results);
      } catch (err) {
        if (!active) return;
        setError("Unable to load ride recommendations.");
        setBackendMatches(null);
      } finally {
        if (active) {
          setLoadingMatches(false);
        }
      }
    };

    loadMatches();

    return () => {
      active = false;
    };
  }, [
    userLocation,
    destinationLat,
    destinationLng,
    searchRadius,
    searchVersion,
  ]);

  const fallbackMatches = useMemo(() => {
    if (backendMatches !== null) return [];
    if (
      destinationLat === null ||
      destinationLng === null ||
      !userLocation ||
      !allRiders
    )
      return [];

    // Fallback: use simple distance-based filtering
    return filterNearbyRiders(
      userLocation,
      `${destinationLat},${destinationLng}`,
      allRiders,
      currentMembers,
      searchRadius,
    );
  }, [
    backendMatches,
    userLocation,
    destinationLat,
    destinationLng,
    allRiders,
    currentMembers,
    searchRadius,
  ]);

  const matchedRiders =
    backendMatches !== null ? backendMatches : fallbackMatches;

  const topMatches = useMemo(() => {
    return matchedRiders.slice(0, 5);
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
    loadingMatches,
    error,
  };
}
