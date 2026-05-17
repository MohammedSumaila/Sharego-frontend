import { Ionicons } from "@expo/vector-icons";
import BottomSheet from "@gorhom/bottom-sheet";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import MapView, { Marker, Polyline } from "react-native-maps";
import RideBottomSheet from "../../components/RideBottomSheet";
import {
  FAKE_RIDERS,
  MOCK_RIDERS,
  RIDE_CONSTANTS,
  RIDE_STATUSES,
} from "../../constants";
import { useRide } from "../../context/RideContext";
import { useRideMatching } from "../../hooks/useRideMatching";
import {
  MatchResult,
  Ride,
  Rider,
  RiderLocation,
  VehicleLocation,
} from "../../types";
import { calculateMidpoint } from "../../utils/distance";
import { calculateFare, calculateRideEfficiency } from "../../utils/efficiency";
import { fetchRides } from "../../api/rides";


export default function LocationScreen() {
  const [region, setRegion] = useState<any>(null);
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<Rider | null>(null);
  const { activeRide, setActiveRide, userLocation, setUserLocation } =
    useRide();
  const [notification, setNotification] = useState("");
  const [timeLeft, setTimeLeft] = useState<number>(
    RIDE_CONSTANTS.MATCHING_TIMEOUT,
  );
  const [formattedTime, setFormattedTime] = useState("3:00");

  const [riderLocations, setRiderLocations] = useState<RiderLocation[]>([
    {
      name: "You",
      latitude: 5.6037,
      longitude: -0.187,
      status: "Heading to meetup",
    },
    {
      name: "Kwame",
      latitude: 5.6102,
      longitude: -0.191,
      status: "Heading to meetup",
    },
    {
      name: "Ama",
      latitude: 5.615,
      longitude: -0.18,
      status: "Heading to meetup",
    },
  ]);

  const [vehicleLocation, setVehicleLocation] = useState<VehicleLocation>({
    latitude: 5.6085,
    longitude: -0.185,
  });
  const [backendRides, setBackendRides] = useState([]);

  const loadRides = async () => {
  try {
    const data = await fetchRides();

    setBackendRides(data);

    console.log("RIDES:", data);
  } catch (error) {
    console.log(error);
  }
  };

  // Convert mock users to Rider type
  const allRiders: Rider[] = useMemo(() => {
    return MOCK_RIDERS.map((rider) => ({
      id: rider.id,
      name: rider.name,
      destination: rider.destination,
      location: { latitude: rider.lat, longitude: rider.lng },
      status: "available",
    }));
  }, []);

  const matchingDestination = activeRide?.destination || destination;

  // Use the matching hook
  const { matchedRiders, topMatches } = useRideMatching({
    userLocation: userLocation || { latitude: 5.6037, longitude: -0.187 },
    userDestination: matchingDestination,
    allRiders,
    currentMembers: activeRide?.members.length || 1,
  });

  const resetRideState = () => {
    setNotification("");
    setFormattedTime("3:00");
    setTimeLeft(RIDE_CONSTANTS.MATCHING_TIMEOUT);
    setSelectedUser(null);
    setRiderLocations([
      {
        name: "You",
        latitude: 5.6037,
        longitude: -0.187,
        status: "Heading to meetup",
      },
      {
        name: "Kwame",
        latitude: 5.6102,
        longitude: -0.191,
        status: "Heading to meetup",
      },
      {
        name: "Ama",
        latitude: 5.615,
        longitude: -0.18,
        status: "Heading to meetup",
      },
    ]);
    setVehicleLocation({
      latitude: 5.6085,
      longitude: -0.185,
    });
    bottomSheetRef.current?.close();
  };

  {
    /* destination point */
  }

  const destinationPoint = {
    latitude: 5.62,
    longitude: -0.175,
  };

  const meetupPoint = useMemo(() => {
    if (riderLocations.length === 0) {
      return (
        userLocation || {
          latitude: region?.latitude || 5.6037,
          longitude: region?.longitude || -0.187,
        }
      );
    }

    const locations = riderLocations.map((rider) => ({
      latitude: rider.latitude,
      longitude: rider.longitude,
    }));

    return calculateMidpoint(locations);
  }, [riderLocations, region, userLocation]);

  const bottomSheetRef = useRef<BottomSheet>(null);

  const estimatedDistance = 10; // km (you can later calculate real distance)
  const totalFare = calculateFare(estimatedDistance);

  const splitFare =
    activeRide && activeRide.members.length > 0
      ? totalFare / activeRide.members.length
      : totalFare;

  const soloFare = totalFare;
  const savings =
    activeRide && activeRide.members.length > 0 ? soloFare - splitFare : 0;

  // Calculate ride efficiency metrics
  const rideEfficiency = useMemo(() => {
    const memberCount = activeRide?.members.length || 1;
    return calculateRideEfficiency(estimatedDistance, memberCount);
  }, [activeRide?.members.length, estimatedDistance]);

  const createRide = () => {
    if (!destination.trim()) {
      Alert.alert("Error", "Enter destination first");
      return;
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + RIDE_CONSTANTS.MATCHING_TIMEOUT * 1000,
    );

    const newRide: Ride = {
      id: Date.now().toString(),
      destination,
      members: ["You"],
      capacity: RIDE_CONSTANTS.MAX_CAPACITY,
      status: RIDE_STATUSES.WAITING,
      meetupPoint,
      createdAt: now,
      expiresAt,
    };

    setActiveRide(newRide);
    setTimeLeft(RIDE_CONSTANTS.MATCHING_TIMEOUT);
    setSelectedUser(null);

    console.log("CREATED RIDE:", newRide);
  };

  const joinRide = (rider: Rider) => {
    if (activeRide) {
      // If a ride already exists
      if (activeRide.members.includes(rider.name)) {
        Alert.alert("Info", "Rider already in ride");
        return;
      }

      if (activeRide.members.length >= activeRide.capacity) {
        Alert.alert("Full", "Ride is already full");
        return;
      }

      if (activeRide.status === RIDE_STATUSES.TRIP_STARTED) {
        Alert.alert("Ride Locked", "This ride has already started");
        return;
      }

      const updatedRide = {
        ...activeRide,
        members: [...activeRide.members, rider.name],
      };

      setActiveRide(updatedRide);
      setSelectedUser(null);

      console.log("UPDATED RIDE:", updatedRide);
    } else {
      // No ride exists → create one and join
      const now = new Date();
      const expiresAt = new Date(
        now.getTime() + RIDE_CONSTANTS.MATCHING_TIMEOUT * 1000,
      );

      const newRide: Ride = {
        id: Date.now().toString(),
        destination: rider.destination,
        members: ["You", rider.name],
        capacity: RIDE_CONSTANTS.MAX_CAPACITY,
        status: RIDE_STATUSES.WAITING,
        meetupPoint,
        createdAt: now,
        expiresAt,
      };

      setActiveRide(newRide);
      setSelectedUser(null);

      console.log("CREATED + JOINED RIDE:", newRide);
    }
  };

  const confirmRide = () => {
    if (!activeRide) return;

    if (activeRide.members.length < 2) {
      Alert.alert(
        "Not enough people",
        "Need at least 2 people to confirm ride",
      );
      return;
    }

    const updatedRide = {
      ...activeRide,
      status: RIDE_STATUSES.MEETING_UP,
    };

    setVehicleLocation(meetupPoint);
    setActiveRide(updatedRide);

    Alert.alert(
      "Ride Confirmed!",
      "Head to the meetup point to order your Bolt/Uber 🚗",
    );
  };

  // Use matched riders from the hook instead of simple filtering
  const filteredUsers = useMemo(() => {
    return topMatches.map((match) => match.rider);
  }, [topMatches]);

  useEffect(() => {
    getLocation();
    loadRides();
  }, []);

  {
    /*riders joining active ride */
  }

  useEffect(() => {
    if (!activeRide) return;

    if (activeRide?.status !== RIDE_STATUSES.WAITING) return;

    let riderIndex = 0;

    const interval = setInterval(() => {
      setActiveRide((prev: Ride | null) => {
        if (!prev) return prev;

        // Stop if ride full
        if (prev.members.length >= prev.capacity) {
          clearInterval(interval);
          return prev;
        }

        const nextRider = FAKE_RIDERS[riderIndex];

        // Stop if no more riders
        if (!nextRider) {
          clearInterval(interval);
          return prev;
        }

        riderIndex++;

        // Notification
        setNotification(`${nextRider} joined the ride 🚗`);

        setTimeout(() => {
          setNotification("");
        }, 3000);

        // Auto expand sheet
        bottomSheetRef.current?.expand();

        return {
          ...prev,
          members: [...prev.members, nextRider],
        };
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [activeRide?.status]);

  {
    /* countdown timer */
  }
  useEffect(() => {
    if (!activeRide) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeRide]);

  // Handle ride expiration
  useEffect(() => {
    if (timeLeft !== 0 || !activeRide) return;

    Alert.alert(
      "Ride Expired",
      activeRide.members.length < 2
        ? "Not enough riders joined in time."
        : "Ride session ended.",
    );

    resetRideState();
    setActiveRide(null);
  }, [timeLeft, activeRide]);

  {
    /* format time left */
  }
  useEffect(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    setFormattedTime(`${minutes}:${seconds < 10 ? "0" : ""}${seconds}`);
  }, [timeLeft]);

  {
    /* rider movement effect */
  }
  useEffect(() => {
    if (
      activeRide?.status !== RIDE_STATUSES.MEETING_UP &&
      activeRide?.status !== RIDE_STATUSES.TRIP_STARTED
    )
      return;

    const interval = setInterval(() => {
      setRiderLocations((prev) =>
        prev.map((rider) => {
          const target =
            activeRide.status === RIDE_STATUSES.MEETING_UP
              ? meetupPoint
              : destinationPoint;

          const moveLat = (target.latitude - rider.latitude) * 0.08;
          const moveLng = (target.longitude - rider.longitude) * 0.08;

          const newLat = rider.latitude + moveLat;
          const newLng = rider.longitude + moveLng;

          const arrived =
            Math.abs(newLat - target.latitude) < 0.0005 &&
            Math.abs(newLng - target.longitude) < 0.0005;

          // Notify ONLY during meetup
          if (
            activeRide.status === RIDE_STATUSES.MEETING_UP &&
            arrived &&
            rider.status !== "Arrived at meetup"
          ) {
            setNotification(`${rider.name} arrived at meetup 📍`);

            setTimeout(() => {
              setNotification("");
            }, 3000);
          }

          return {
            ...rider,
            latitude: newLat,
            longitude: newLng,
            status:
              activeRide.status === RIDE_STATUSES.MEETING_UP
                ? arrived
                  ? "Arrived at meetup"
                  : "Heading to meetup"
                : arrived
                  ? "Reached destination"
                  : "Trip in progress",
          };
        }),
      );
    }, 2000);

    return () => clearInterval(interval);
  }, [activeRide]);

  {
    /* Arrival effect */
  }
  useEffect(() => {
    if (activeRide?.status !== RIDE_STATUSES.MEETING_UP) return;

    const allArrived = riderLocations.every((rider) => {
      const latDiff = Math.abs(rider.latitude - meetupPoint.latitude);
      const lngDiff = Math.abs(rider.longitude - meetupPoint.longitude);
      return latDiff < 0.0005 && lngDiff < 0.0005;
    });

    if (allArrived) {
      setNotification("All riders reached meetup point 🎉");

      setTimeout(() => {
        setNotification("");
      }, 3000);

      setActiveRide((prev: Ride | null) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: RIDE_STATUSES.ALL_ARRIVED,
        };
      });
    }
  }, [riderLocations, meetupPoint]);

  // start vehicle movement
  useEffect(() => {
    if (activeRide?.status !== RIDE_STATUSES.TRIP_STARTED) return;

    const interval = setInterval(() => {
      setVehicleLocation((prev) => {
        const moveLat = (destinationPoint.latitude - prev.latitude) * 0.08;
        const moveLng = (destinationPoint.longitude - prev.longitude) * 0.08;

        return {
          latitude: prev.latitude + moveLat,
          longitude: prev.longitude + moveLng,
        };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [activeRide?.status]);

  // Detect trip completion

  useEffect(() => {
    if (activeRide?.status !== "trip_started") return;

    const latDiff = Math.abs(
      vehicleLocation.latitude - destinationPoint.latitude,
    );

    const lngDiff = Math.abs(
      vehicleLocation.longitude - destinationPoint.longitude,
    );

    const arrived = latDiff < 0.0005 && lngDiff < 0.0005;

    if (arrived) {
      setNotification("Trip completed 🎉");

      setActiveRide((prev: any) => ({
        ...prev,
        status: "trip_completed",
      }));

      setTimeout(() => {
        resetRideState();

        setActiveRide(null);
      }, 3000);
    }
  }, [vehicleLocation]);

  // Start trip automatically
  useEffect(() => {
    if (activeRide?.status !== "all_arrived") return;

    const timeout = setTimeout(() => {
      setNotification("Trip has started 🚗");

      setActiveRide((prev: any) => ({
        ...prev,
        status: "trip_started",
      }));
    }, 3000);

    return () => clearTimeout(timeout);
  }, [activeRide]);

  // Trip completed
  useEffect(() => {
    if (activeRide?.status !== "trip_started") return;

    const allArrivedDestination = riderLocations.every((rider) => {
      const latDiff = Math.abs(rider.latitude - destinationPoint.latitude);

      const lngDiff = Math.abs(rider.longitude - destinationPoint.longitude);

      return latDiff < 0.0005 && lngDiff < 0.0005;
    });

    if (allArrivedDestination) {
      setNotification("Trip completed 🎉");

      setTimeout(() => {
        setActiveRide(null);

        resetRideState();
      }, 3000);

      setActiveRide((prev: any) => ({
        ...prev,
        status: "trip_completed",
      }));
    }
  }, [riderLocations, activeRide]);

  const getLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permission denied", "Enable location access");
        setLoading(false);
        return;
      }

      let current = await Location.getCurrentPositionAsync({});

      setRegion({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });

      setLoading(false);
    } catch (e) {
      console.log(e);
      setLoading(false);
    }
  };

  const router = useRouter();

  const handleJoinMatch = (match: MatchResult) => {
    joinRide(match.rider);
  };

  if (loading || !region) {
    return (
      <View style={styles.center}>
        <Text>Loading map...</Text>
      </View>
    );
  }

  const isRideActive =
    activeRide?.status === "meeting_up" ||
    activeRide?.status === "trip_started";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        <MapView style={styles.map} initialRegion={region} showsUserLocation>
          {filteredUsers.map((user) => (
            <Marker
              key={user.id}
              coordinate={{
                latitude: user.location.latitude,
                longitude: user.location.longitude,
              }}
              title={user.name}
              description={`Going to ${user.destination}`}
              onPress={() => setSelectedUser(user)}
            />
          ))}
          // rider markers
          {activeRide?.status === "meeting_up" &&
            riderLocations.map((rider, index) => (
              <Marker
                key={index}
                coordinate={{
                  latitude: rider.latitude,
                  longitude: rider.longitude,
                }}
                title={rider.name}
                description={rider.status}
                pinColor={rider.name === "You" ? "blue" : "green"}
              />
            ))}
          {isRideActive && (
            <Marker
              coordinate={meetupPoint}
              title="Meetup Point"
              description="Pickup coordination point"
              pinColor="orange"
            />
          )}
          {activeRide?.status === "trip_started" && (
            <Marker
              coordinate={vehicleLocation}
              title="Shared Ride"
              description="Passengers onboard"
              pinColor="black"
            />
          )}
          {activeRide?.status === "trip_started" && (
            <Marker
              coordinate={destinationPoint}
              title="Destination"
              description="Final destination"
              pinColor="red"
            />
          )}
          // meeting route
          {isRideActive &&
            riderLocations.map((rider, index) => (
              <Polyline
                key={index}
                coordinates={[
                  {
                    latitude: rider.latitude,
                    longitude: rider.longitude,
                  },
                  meetupPoint,
                ]}
                strokeWidth={4}
                strokeColor="#2563EB"
              />
            ))}
          // destination point marker
          {activeRide?.status === "trip_started" && (
            <Polyline
              coordinates={[vehicleLocation, destinationPoint]}
              strokeWidth={5}
              strokeColor="#16A34A"
            />
          )}
        </MapView>

        {activeRide && (
          <RideBottomSheet
            ref={bottomSheetRef}
            destination={activeRide.destination}
            members={activeRide.members}
            totalFare={totalFare}
            splitFare={splitFare}
            savings={savings}
            rideStatus={activeRide.status}
            formattedTime={formattedTime}
            notification={notification}
            confirmRide={confirmRide}
            cancelRide={() => setActiveRide(null)}
            rideEfficiency={rideEfficiency}
            availableMatches={topMatches}
            onJoinMatch={handleJoinMatch}
          />
        )}

        {selectedUser && (
          <View style={styles.bottomCard}>
            <Text style={styles.cardName}>{selectedUser.name}</Text>
            <Text style={styles.cardRoute}>
              Going to {selectedUser.destination}
            </Text>
            <TouchableOpacity onPress={() => setSelectedUser(null)}>
              <Text style={{ color: "red", marginTop: 10 }}>Close</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.joinBtn}
              onPress={() => joinRide(selectedUser)}
            >
              <Text style={{ color: "#fff" }}>Join Ride</Text>
            </TouchableOpacity>
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Where are you going?"
          value={destination}
          onChangeText={(text) => setDestination(text)}
        />

        <View
  style={{
    position: "absolute",
    top: 130,
    left: 20,
    right: 20,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    elevation: 5,
    maxHeight: 200,
  }}
>
      <Text style={{ fontWeight: "bold" }}>
        Active Backend Rides
      </Text>

      {backendRides.map((ride: any) => (
        <View
          key={ride.id}
          style={{
            marginTop: 10,
            paddingBottom: 10,
            borderBottomWidth: 1,
            borderBottomColor: "#ddd",
          }}
        >
          <Text>
            Destination: {ride.destination}
          </Text>

          <Text>
            Creator: {ride.creator_username}
          </Text>

          <Text>
            Status: {ride.status}
          </Text>
        </View>
          ))}
        </View>

        {!selectedUser && !activeRide && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.createBtn} onPress={createRide}>
              <Ionicons name="add-circle" size={22} color="#fff" />
              <Text style={styles.createBtnText}>Create Ride</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  input: {
    position: "absolute",
    top: 60,
    left: 20,
    right: 20,
    height: 50,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 15,
    elevation: 5,
    fontSize: 16,
  },
  buttonContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    gap: 12,
  },
  createBtn: {
    height: 56,
    backgroundColor: "#10B981",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  createBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    marginLeft: 8,
  },
  findBtn: {
    height: 56,
    backgroundColor: "#2563EB",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  findBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    marginLeft: 8,
  },
  bottomCard: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 20, // 🔥 increase elevation
    zIndex: 100, // 🔥 ensure it's on top
  },

  cardName: {
    fontSize: 18,
    fontWeight: "bold",
  },

  cardRoute: {
    marginTop: 5,
    color: "#555",
  },
  joinBtn: {
    marginTop: 15,
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
});
