import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

type RideType = {
  id: string;
  destination: string;
  members: string[];
  capacity: number;
  status: string;
};

type RideContextType = {
  activeRide: RideType | null;
  setActiveRide: React.Dispatch<React.SetStateAction<RideType | null>>;
  loadingRide: boolean;
};

const RideContext = createContext<RideContextType | undefined>(undefined);

export function RideProvider({ children }: { children: React.ReactNode }) {
  const [activeRide, setActiveRide] = useState<RideType | null>(null);
  const [loadingRide, setLoadingRide] = useState(true);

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
        setActiveRide(JSON.parse(savedRide));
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
        await AsyncStorage.setItem("ACTIVE_RIDE", JSON.stringify(activeRide));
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
      }}
    >
      {children}
    </RideContext.Provider>
  );
}

export function useRide() {
  const context = useContext(RideContext);

  if (!context) {
    throw new Error("useRide must be used inside RideProvider");
  }

  return context;
}
