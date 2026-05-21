import { Ionicons } from "@expo/vector-icons";
import BottomSheet from "@gorhom/bottom-sheet";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  FlatList,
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
import {
  fetchRides,
  createRideApi,
  joinRideApi,
  confirmRideApi,
  startRideApi,
  completeRideApi,
  cancelRideApi,
} from "../../api/rides";
import { getToken, getUsername } from "../../utils/storage";

type BackendRide = {
  id: number;
  destination: string;
  creator_username: string;
  status: string;
  capacity: number;
  members: { username: string }[];
  created_at?: string;
};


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
  const [backendRides, setBackendRides] = useState<BackendRide[]>([]);
  const [joinLoadingId, setJoinLoadingId] = useState<number | null>(null);
  const [creatingRide, setCreatingRide] = useState(false);
  const [rideActionLoading, setRideActionLoading] = useState<
    "confirm" | "start" | "complete" | "cancel" | null
  >(null);
  const [rideReadyToComplete, setRideReadyToComplete] = useState(false);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [showRidesList, setShowRidesList] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const username = await getUsername();
      setCurrentUsername(username);
    };

    loadUser();
  }, []);

  const activeRideRef = useRef<typeof activeRide | null>(null);
  useEffect(() => {
    activeRideRef.current = activeRide;
  }, [activeRide]);

  const getRideStatusRank = (status: string) => {
    switch (status) {
      case RIDE_STATUSES.WAITING:
        return 0;
      case RIDE_STATUSES.MEETING_UP:
        return 1;
      case RIDE_STATUSES.ALL_ARRIVED:
        return 2;
      case RIDE_STATUSES.TRIP_STARTED:
        return 3;
      case "completed":
      case RIDE_STATUSES.TRIP_COMPLETED:
        return 4;
      case "cancelled":
        return 5;
      default:
        return 0;
    }
  };

  const mapBackendRideToLocalRide = (
    ride: BackendRide,
    currentRide: Ride | null,
  ): Ride => {
    const mappedMembers = ride.members.map((member) => member.username);

    const updatedRide: Ride = {
      id: ride.id.toString(),
      destination: ride.destination,
      members: mappedMembers,
      capacity: ride.capacity,
      status:
        ride.status === "completed"
          ? RIDE_STATUSES.TRIP_COMPLETED
          : ride.status,
      createdAt: ride.created_at ? new Date(ride.created_at) : new Date(),
      expiresAt: currentRide?.expiresAt || new Date(Date.now() + 180000),
      backendRideId: ride.id,
      creatorUsername: ride.creator_username,
      meetupPoint: currentRide?.meetupPoint,
    };

    if (!currentRide) {
      return updatedRide;
    }

    const backendRank = getRideStatusRank(updatedRide.status);
    const localRank = getRideStatusRank(currentRide.status);

    if (backendRank >= localRank) {
      return {
        ...currentRide,
        members: mappedMembers,
        capacity: ride.capacity,
        status: updatedRide.status,
      };
    }

    return currentRide;
  };

  const loadRides = useCallback(async () => {
    try {
      const data: BackendRide[] = await fetchRides();

      setBackendRides(data);

      const current = activeRideRef.current;
      if (current?.backendRideId) {
        const matchedBackendRide = data.find(
          (ride: BackendRide) => ride.id === current.backendRideId,
        );

        if (matchedBackendRide) {
          setActiveRide((prev) =>
            mapBackendRideToLocalRide(matchedBackendRide, prev ?? null),
          );
        }
      }

      console.log("RIDES:", data);
    } catch (error) {
      console.log(error);
    }
  }, []);

  const handleBackendRideJoin = async (ride: BackendRide) => {
    if (ride.members.length >= ride.capacity) {
      Alert.alert("Ride Full", "This ride is already full.");
      return;
    }

    if (ride.status !== "waiting") {
      Alert.alert("Cannot Join", "This ride is no longer open for joining.");
      return;
    }

    setJoinLoadingId(ride.id);

    try {
      const updatedBackendRide = await joinRideApi(ride.id);
      Alert.alert("Joined", "You have successfully joined the ride.");

      await loadRides();

      if (!activeRide || activeRide.backendRideId === ride.id) {
        const localRide: Ride = {
          id: updatedBackendRide.id.toString(),
          destination: updatedBackendRide.destination,
          members: updatedBackendRide.members.map(
            (member: { username: string }) => member.username,
          ),
          capacity: updatedBackendRide.capacity,
          status:
            updatedBackendRide.status === "completed"
              ? RIDE_STATUSES.TRIP_COMPLETED
              : updatedBackendRide.status,
          createdAt: updatedBackendRide.created_at
            ? new Date(updatedBackendRide.created_at)
            : new Date(),
          expiresAt: activeRide?.expiresAt || new Date(Date.now() + 180000),
          backendRideId: updatedBackendRide.id,
          creatorUsername: updatedBackendRide.creator_username,
          meetupPoint: activeRide?.meetupPoint,
        };

        setActiveRide(localRide);
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.detail || error?.message || "Unable to join ride.";
      Alert.alert("Join failed", message.toString());
    } finally {
      setJoinLoadingId(null);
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

  const rideStatusLabels: Record<string, string> = {
    waiting: "Waiting",
    confirmed: "Confirmed",
    meeting_up: "Meeting Up",
    trip_started: "Trip Started",
    completed: "Completed",
    cancelled: "Cancelled",
    trip_completed: "Trip Completed",
  };

  const getStatusLabel = (status: string) =>
    rideStatusLabels[status] || status.replace(/_/g, " ");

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
    setRideReadyToComplete(false);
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

  const createRide = async () => {
    if (!destination.trim()) {
      Alert.alert("Error", "Enter destination first");
      return;
    }

    if (!region) {
      Alert.alert("Error", "Unable to determine pickup location.");
      return;
    }

    const token = await getToken();
    if (!token) {
      Alert.alert("Not authenticated", "Please log in before creating a ride.");
      return;
    }

    setCreatingRide(true);

    try {
      const backendRide: BackendRide = await createRideApi(
        destination.trim(),
        region.latitude,
        region.longitude,
      );

      await loadRides();

      const now = new Date();
      const createdAt = backendRide.created_at
        ? new Date(backendRide.created_at)
        : now;
      const expiresAt = new Date(
        createdAt.getTime() + RIDE_CONSTANTS.MATCHING_TIMEOUT * 1000,
      );

      const localRide: Ride = {
        id: backendRide.id.toString(),
        destination: backendRide.destination,
        members: backendRide.members?.map((member) => member.username) || ["You"],
        capacity: backendRide.capacity,
        status: backendRide.status,
        meetupPoint,
        createdAt,
        expiresAt,
        backendRideId: backendRide.id,
        creatorUsername: currentUsername || "You",
      };

      setActiveRide(localRide);
      setTimeLeft(RIDE_CONSTANTS.MATCHING_TIMEOUT);
      setSelectedUser(null);
      setDestination("");

      Alert.alert("Ride Created", "Your ride has been created successfully.");
    } catch (error: any) {
      console.log("CREATE RIDE ERROR:", error);
      console.log("CREATE RIDE RESPONSE:", error?.response);

      const responseData = error?.response?.data;
      const status = error?.response?.status;

      const message =
        (responseData && typeof responseData === "object"
          ? JSON.stringify(responseData)
          : responseData) || error?.message || "Unable to create ride.";

      Alert.alert(
        `Create failed${status ? ` (${status})` : ""}`,
        message.toString(),
      );
    } finally {
      setCreatingRide(false);
    }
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
        creatorUsername: currentUsername || "You",
      };

      setActiveRide(newRide);
      setSelectedUser(null);

      console.log("CREATED + JOINED RIDE:", newRide);
    }
  };

  const isActiveRideCreator = Boolean(
    activeRide?.creatorUsername && currentUsername === activeRide.creatorUsername,
  );

  const handleConfirmRide = async () => {
    if (!activeRide) return;

    if (activeRide.members.length < 2) {
      Alert.alert(
        "Not enough people",
        "Need at least 2 people to confirm ride",
      );
      return;
    }

    if (!activeRide.backendRideId) {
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
      return;
    }

    setRideActionLoading("confirm");

    try {
      const backendRide = await confirmRideApi(activeRide.backendRideId);
      await loadRides();

      setActiveRide((prev) =>
        prev
          ? {
              ...prev,
              status: backendRide.status,
              members: backendRide.members.map(
                (member: { username: string }) => member.username,
              ),
            }
          : prev,
      );
      setVehicleLocation(meetupPoint);
      Alert.alert("Ride Confirmed!", "The ride has been confirmed.");
    } catch (error: any) {
      const message =
        error?.response?.data?.error || error?.response?.data?.detail ||
        error?.message || "Unable to confirm ride.";
      Alert.alert("Confirmation failed", message.toString());
    } finally {
      setRideActionLoading(null);
    }
  };

  const handleStartRide = async () => {
    if (!activeRide) return;

    if (!activeRide.backendRideId) {
      setActiveRide((prev) =>
        prev ? { ...prev, status: RIDE_STATUSES.TRIP_STARTED } : prev,
      );
      return;
    }

    setRideActionLoading("start");

    try {
      const backendRide = await startRideApi(activeRide.backendRideId);
      await loadRides();

      setActiveRide((prev) =>
        prev
          ? {
              ...prev,
              status: backendRide.status,
              members: backendRide.members.map(
                (member: { username: string }) => member.username,
              ),
            }
          : prev,
      );
      Alert.alert("Trip Started", "The trip is now in progress.");
    } catch (error: any) {
      const message =
        error?.response?.data?.error || error?.response?.data?.detail ||
        error?.message || "Unable to start trip.";
      Alert.alert("Start failed", message.toString());
    } finally {
      setRideActionLoading(null);
    }
  };

  const handleCompleteRide = async () => {
    if (!activeRide) return;

    if (!activeRide.backendRideId) {
      setActiveRide((prev) =>
        prev ? { ...prev, status: RIDE_STATUSES.TRIP_COMPLETED } : prev,
      );
      return;
    }

    setRideActionLoading("complete");

    try {
      const backendRide = await completeRideApi(activeRide.backendRideId);
      await loadRides();

      setActiveRide((prev) =>
        prev
          ? {
              ...prev,
              status:
                backendRide.status === "completed"
                  ? RIDE_STATUSES.TRIP_COMPLETED
                  : backendRide.status,
            }
          : prev,
      );
      setRideReadyToComplete(false);
      Alert.alert("Ride Completed", "The ride has been completed.");
      setTimeout(() => {
        resetRideState();
        setActiveRide(null);
      }, 2000);
    } catch (error: any) {
      const message =
        error?.response?.data?.error || error?.response?.data?.detail ||
        error?.message || "Unable to complete ride.";
      Alert.alert("Complete failed", message.toString());
    } finally {
      setRideActionLoading(null);
    }
  };

  const handleCancelRide = async () => {
    if (!activeRide) {
      setActiveRide(null);
      return;
    }

    if (!activeRide.backendRideId) {
      resetRideState();
      setActiveRide(null);
      return;
    }

    setRideActionLoading("cancel");
    try {
      const backendRide = await cancelRideApi(activeRide.backendRideId);
      await loadRides();

      setActiveRide((prev) =>
        prev
          ? {
              ...prev,
              status: backendRide.status,
            }
          : prev,
      );
      Alert.alert("Ride Cancelled", "The ride has been cancelled.");
      setTimeout(() => {
        resetRideState();
        setActiveRide(null);
      }, 2000);
    } catch (error: any) {
      const message =
        error?.response?.data?.error || error?.response?.data?.detail ||
        error?.message || "Unable to cancel ride.";
      Alert.alert("Cancel failed", message.toString());
    } finally {
      setRideActionLoading(null);
    }
  };

  // Use matched riders from the hook instead of simple filtering
  const filteredUsers = useMemo(() => {
    return topMatches.map((match) => match.rider);
  }, [topMatches]);

  useEffect(() => {
    getLocation();
    loadRides();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      loadRides();
    }, 10000);

    return () => clearInterval(interval);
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

    if (arrived && !rideReadyToComplete) {
      setRideReadyToComplete(true);
      setNotification("Ride is ready to complete. Creator can finish the ride.");

      setTimeout(() => {
        setNotification("");
      }, 3000);
    }
  }, [vehicleLocation, activeRide, rideReadyToComplete]);

  // Trip start is controlled by the ride creator through the ride controls.

  // Trip completion is controlled by the ride creator through the action button.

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
          {/* rider markers */}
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
          {/* meeting route */}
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
          {/* destination point marker */}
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
            confirmRide={handleConfirmRide}
            cancelRide={handleCancelRide}
            startRide={handleStartRide}
            completeRide={handleCompleteRide}
            isCreator={isActiveRideCreator}
            rideActionLoading={rideActionLoading}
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

        {/* Collapsible Rides List Header */}
        <TouchableOpacity
          style={styles.ridesHeaderBtn}
          onPress={() => setShowRidesList(!showRidesList)}
        >
          <Text style={styles.ridesHeaderText}>
            Available Rides ({backendRides.length})
          </Text>
          <Ionicons
            name={showRidesList ? "chevron-up" : "chevron-down"}
            size={20}
            color="#fff"
          />
        </TouchableOpacity>

        {/* Expandable Rides List */}
        {showRidesList && backendRides.length > 0 && (
          <View style={styles.ridesListContainer}>
            <FlatList
              data={backendRides}
              keyExtractor={(ride) => ride.id.toString()}
              scrollEnabled={true}
              nestedScrollEnabled={true}
              renderItem={({ item: ride }) => {
                const isFull = ride.members.length >= ride.capacity;
                const isUnavailable = ride.status !== "waiting";
                const isJoining = joinLoadingId === ride.id;
                const isOwnRide = currentUsername === ride.creator_username;
                const alreadyJoined = currentUsername
                  ? ride.members.some((member) => member.username === currentUsername)
                  : false;
                const isActiveRide = activeRide?.id === ride.id.toString();

                return (
                  <View style={styles.rideCard}>
                    <View style={styles.rideCardHeader}>
                      <Text style={styles.rideCardDestination}>{ride.destination}</Text>
                      <Text style={styles.rideCardStatus}>{getStatusLabel(ride.status)}</Text>
                    </View>

                    <Text style={styles.rideCardText}>Creator: {ride.creator_username}</Text>
                    <Text style={styles.rideCardText}>
                      Members: {ride.members.length}/{ride.capacity}
                    </Text>

                    <TouchableOpacity
                      style={[
                        styles.joinRideBtn,
                        (isFull || isUnavailable || isOwnRide || alreadyJoined || isActiveRide) &&
                          styles.joinRideBtnDisabled,
                      ]}
                      onPress={() => handleBackendRideJoin(ride)}
                      disabled={isFull || isUnavailable || isOwnRide || alreadyJoined || isActiveRide || isJoining}
                    >
                      {isJoining ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={styles.joinRideBtnText}>
                          {isFull
                            ? "Ride Full"
                            : isUnavailable
                            ? "Unavailable"
                            : isOwnRide
                            ? "Your Ride"
                            : alreadyJoined || isActiveRide
                            ? "Joined"
                            : "Join Ride"}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              }}
            />
          </View>
        )}

        {showRidesList && backendRides.length === 0 && (
          <View style={styles.noRidesContainer}>
            <Text style={styles.noRidesText}>No rides available.</Text>
          </View>
        )}

        {!selectedUser && !activeRide && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.createBtn, creatingRide && styles.createBtnDisabled]}
              onPress={createRide}
              disabled={creatingRide}
            >
              {creatingRide ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="add-circle" size={22} color="#fff" />
                  <Text style={styles.createBtnText}>Create Ride</Text>
                </>
              )}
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
  createBtnDisabled: {
    opacity: 0.7,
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
  ridesHeaderBtn: {
    position: "absolute",
    top: 130,
    left: 20,
    right: 20,
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 5,
    zIndex: 50,
  },
  ridesHeaderText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  ridesListContainer: {
    position: "absolute",
    top: 190,
    left: 20,
    right: 20,
    maxHeight: 280,
    backgroundColor: "rgba(255,255,255,0.98)",
    borderRadius: 14,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    zIndex: 49,
  },
  noRidesContainer: {
    position: "absolute",
    top: 190,
    left: 20,
    right: 20,
    backgroundColor: "rgba(255,255,255,0.98)",
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderRadius: 14,
    elevation: 8,
    alignItems: "center",
  },
  noRidesText: {
    color: "#999",
    fontSize: 14,
  },
  rideCard: {
    marginBottom: 0,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  rideCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  rideCardDestination: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    flex: 1,
    marginRight: 10,
  },
  rideCardStatus: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563EB",
    textTransform: "uppercase",
  },
  rideCardText: {
    fontSize: 13,
    color: "#4B5563",
    marginBottom: 4,
  },
  joinRideBtn: {
    marginTop: 10,
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  joinRideBtnDisabled: {
    backgroundColor: "#9CA3AF",
  },
  joinRideBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
});
