import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Location, Ride } from "../types";

type RideContextType = {
  activeRide: Ride | null;
  setActiveRide: React.Dispatch<React.SetStateAction<Ride | null>>;
  loadingRide: boolean;
  userLocation: Location | null;
  setUserLocation: React.Dispatch<React.SetStateAction<Location | null>>;
};

const RideContext = createContext<RideContextType | undefined>(undefined);

export function RideProvider({ children }: { children: React.ReactNode }) {
  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [loadingRide, setLoadingRide] = useState(true);
  const [userLocation, setUserLocation] = useState<Location | null>(null);

  // LOAD SAVED RIDE
  useEffect(() => {
    loadRide();
  }, []);

  // SAVE RIDE WHEN IT CHANGES
  useEffect(() => {
    saveRide();
  }, [activeRide]);

  const loadRide = async () => {
    try {
      const savedRide = await AsyncStorage.getItem("ACTIVE_RIDE");

      if (savedRide) {
        const parsedRide = JSON.parse(savedRide);
        // Convert date strings back to Date objects
        if (parsedRide.createdAt) {
          parsedRide.createdAt = new Date(parsedRide.createdAt);
        }
        if (parsedRide.expiresAt) {
          parsedRide.expiresAt = new Date(parsedRide.expiresAt);
        }
        setActiveRide(parsedRide);
      }
    } catch (error) {
      console.log("LOAD RIDE ERROR:", error);
    } finally {
      setLoadingRide(false);
    }
  };

  const saveRide = async () => {
    try {
      if (activeRide) {
        // Convert Date objects to ISO strings for storage
        const rideToSave = {
          ...activeRide,
          createdAt: activeRide.createdAt.toISOString(),
          expiresAt: activeRide.expiresAt.toISOString(),
        };
        await AsyncStorage.setItem("ACTIVE_RIDE", JSON.stringify(rideToSave));
      } else {
        await AsyncStorage.removeItem("ACTIVE_RIDE");
      }
    } catch (error) {
      console.log("SAVE RIDE ERROR:", error);
    }
  };

  return (
    <RideContext.Provider
      value={{
        activeRide,
        setActiveRide,
        loadingRide,
        userLocation,
        setUserLocation,
      }}
    >
      {children}
    </RideContext.Provider>
  );
}

export function useRide() {
  const context = useContext(RideContext);
  if (!context) {
    throw new Error("useRide must be used within RideProvider");
  }
  return context;
}
