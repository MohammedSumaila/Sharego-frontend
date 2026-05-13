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
// import MapView, { Marker } from "react-native-maps";
import MapView, { Marker, Polyline } from "react-native-maps";
import RideBottomSheet from "../../components/RideBottomSheet";
import { useRide } from "../../context/RideContext";

const mockUsers = [
  { id: "1", name: "Kwame", destination: "East Legon", lat: 5.67, lng: -0.17 },
  { id: "2", name: "Ama", destination: "Airport", lat: 5.6, lng: -0.19 },
  { id: "3", name: "Kojo", destination: "East Legon", lat: 5.66, lng: -0.18 },
];

const fakeRiders = ["Yaw", "Akosua", "Fiifi", "Abena", "Kofi", "Esi"];

const initialRiderLocations = [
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
];

const calculateFare = (distance: number) => {
  const baseFare = 20;
  const perKm = 2;

  return baseFare + distance * perKm;
};

export default function LocationScreen() {
  const [region, setRegion] = useState<any>(null);
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const { activeRide, setActiveRide } = useRide();
  const [notification, setNotification] = useState("");
  const [timeLeft, setTimeLeft] = useState(180);
  const [formattedTime, setFormattedTime] = useState("3:00");
  {
    /* rider locations */
  }
  const [riderLocations, setRiderLocations] = useState(initialRiderLocations);
  const [vehicleLocation, setVehicleLocation] = useState({
    latitude: 5.6085,
    longitude: -0.185,
  });

  const resetRideState = () => {
    setNotification("");

    setFormattedTime("3:00");

    setTimeLeft(180);

    setSelectedUser(null);

    setRiderLocations([...initialRiderLocations]);

    setVehicleLocation({
      latitude: meetupPoint.latitude,
      longitude: meetupPoint.longitude,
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

  {
    /* dynamic meetup point */
  }
  const meetupPoint = useMemo(() => {
    if (riderLocations.length === 0) {
      return {
        latitude: region?.latitude || 5.6037,
        longitude: region?.longitude || -0.187,
      };
    }

    const totalLat = riderLocations.reduce(
      (sum, rider) => sum + rider.latitude,
      0,
    );

    const totalLng = riderLocations.reduce(
      (sum, rider) => sum + rider.longitude,
      0,
    );

    return {
      latitude: totalLat / riderLocations.length,
      longitude: totalLng / riderLocations.length,
    };
  }, [riderLocations, region]);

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

  const createRide = () => {
    if (!destination.trim()) {
      Alert.alert("Error", "Enter destination first");
      return;
    }

    const newRide = {
      id: Date.now().toString(),
      destination,
      members: ["You"],
      capacity: 4,
      status: "waiting",
    };

    setActiveRide(newRide);
    setTimeLeft(180);
    setSelectedUser(null); // close any selected user

    console.log("CREATED RIDE:", newRide);
  };

  const joinRide = (user: any) => {
    {
      /* If a ride already exists */
    }
    if (activeRide) {
      {
        /*  Prevent duplicates */
      }
      if (activeRide.members.includes(user.name)) {
        Alert.alert("Info", "User already in ride");
        return;
      }

      {
        /*  check capacity */
      }
      if (activeRide.members.length >= activeRide.capacity) {
        Alert.alert("Full", "Ride is already full");
        return;
      }
      {
        /* lock ride after confirmation */
      }

      if (activeRide && activeRide.status === "confirmed") {
        Alert.alert("Ride Locked", "This ride is already confirmed");
        return;
      }

      const updatedRide = {
        ...activeRide,
        members: [...activeRide.members, user.name],
      };

      setActiveRide(updatedRide);
      setSelectedUser(null);

      console.log("UPDATED RIDE:", updatedRide);
    } else {
      {
        /* No ride exists → create one and join */
      }
      const newRide = {
        id: Date.now().toString(),
        destination: user.destination,
        members: ["You", user.name],
        capacity: 4,
        status: "waiting",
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
      status: "meeting_up",
    };

    setVehicleLocation({
      latitude: meetupPoint.latitude,
      longitude: meetupPoint.longitude,
    });

    setActiveRide(updatedRide);

    Alert.alert("Ride Confirmed!", "You can now order your Uber/Bolt 🚗");
  };

  const filteredUsers = mockUsers.filter((user) => {
    if (!destination) return false;

    const sameDestination = user.destination
      .toLowerCase()
      .includes(destination.toLowerCase().trim());

    return sameDestination;
  });

  useEffect(() => {
    getLocation();
  }, []);

  {
    /*riders joining active ride */
  }

  useEffect(() => {
    if (!activeRide) return;

    if (activeRide?.status !== "waiting") return;

    let riderIndex = 0;

    const interval = setInterval(() => {
      setActiveRide((prev: any) => {
        if (!prev) return prev;

        {
          /*stop if ride full */
        }
        if (prev.members.length >= prev.capacity) {
          clearInterval(interval);
          return prev;
        }

        const nextRider = fakeRiders[riderIndex];

        {
          /* stop if no more riders */
        }
        if (!nextRider) {
          clearInterval(interval);
          return prev;
        }

        riderIndex++;

        {
          /* notification */
        }
        setNotification(`${nextRider} joined the ride 🚗`);

        setTimeout(() => {
          setNotification("");
        }, 3000);

        {
          /* auto expand sheet */
        }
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

  // handle ride expiration

  useEffect(() => {
    if (timeLeft !== 0 || !activeRide) return;

    Alert.alert(
      "Ride Expired",
      activeRide.members.length < 2
        ? "Not enough riders joined in time."
        : "Ride session ended.",
    );

    // setActiveRide(null);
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
      activeRide?.status !== "meeting_up" &&
      activeRide?.status !== "trip_started"
    )
      return;

    const interval = setInterval(() => {
      setRiderLocations((prev) =>
        prev.map((rider) => {
          const target =
            activeRide.status === "meeting_up" ? meetupPoint : destinationPoint;

          const moveLat = (target.latitude - rider.latitude) * 0.08;

          const moveLng = (target.longitude - rider.longitude) * 0.08;

          const newLat = rider.latitude + moveLat;

          const newLng = rider.longitude + moveLng;

          const arrived =
            Math.abs(newLat - target.latitude) < 0.0005 &&
            Math.abs(newLng - target.longitude) < 0.0005;

          // notify ONLY during meetup
          if (
            activeRide.status === "meeting_up" &&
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
              activeRide.status === "meeting_up"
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
    if (activeRide?.status !== "meeting_up") return;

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

      setActiveRide((prev: any) => ({
        ...prev,
        status: "all_arrived",
      }));
    }
  }, [riderLocations]);

  // start vehicle movement

  useEffect(() => {
    if (activeRide?.status !== "trip_started") return;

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

  const handleSearch = () => {
    if (!destination.trim()) {
      Alert.alert("Error", "Enter destination");
      return;
    }

    router.push({
      pathname: "/matching",
      params: {
        destination,
        lat: region.latitude.toString(),
        lng: region.longitude.toString(),
      },
    });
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
                latitude: user.lat,
                longitude: user.lng,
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

        {!selectedUser && !activeRide && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.createBtn} onPress={createRide}>
              <Ionicons name="add-circle" size={22} color="#fff" />
              <Text style={styles.createBtnText}>Create Ride</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.findBtn} onPress={handleSearch}>
              <Ionicons name="search" size={22} color="#fff" />
              <Text style={styles.findBtnText}>Find Ride Partners</Text>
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
