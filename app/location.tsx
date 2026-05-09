import BottomSheet from "@gorhom/bottom-sheet";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import MapView, { Marker } from "react-native-maps";
import RideBottomSheet from "../components/RideBottomSheet";

const mockUsers = [
  { id: "1", name: "Kwame", destination: "East Legon", lat: 5.67, lng: -0.17 },
  { id: "2", name: "Ama", destination: "Airport", lat: 5.6, lng: -0.19 },
  { id: "3", name: "Kojo", destination: "East Legon", lat: 5.66, lng: -0.18 },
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
  const [activeRide, setActiveRide] = useState<any>(null);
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
    setSelectedUser(null); // close any selected user

    console.log("CREATED RIDE:", newRide);
  };

  const joinRide = (user: any) => {
    // If a ride already exists
    if (activeRide) {
      // Prevent duplicates
      if (activeRide.members.includes(user.name)) {
        Alert.alert("Info", "User already in ride");
        return;
      }

      // Check capacity
      if (activeRide.members.length >= activeRide.capacity) {
        Alert.alert("Full", "Ride is already full");
        return;
      }
      // lock ride after confirmation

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
      // No ride exists → create one and join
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
      status: "confirmed",
    };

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
            formattedTime={"2:45"}
            notification={
              activeRide.members.length > 1
                ? `${activeRide.members[activeRide.members.length - 1]} joined 🚗`
                : ""
            }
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
          <TouchableOpacity style={styles.createBtn} onPress={createRide}>
            <Text style={{ color: "#fff" }}>Create Ride</Text>
          </TouchableOpacity>
        )}

        {!selectedUser && !activeRide && (
          <TouchableOpacity style={styles.button} onPress={handleSearch}>
            <Text style={styles.buttonText}>Find Ride Partners</Text>
          </TouchableOpacity>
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
  },
  button: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    height: 55,
    backgroundColor: "#2563EB",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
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
  createBtn: {
    position: "absolute",
    bottom: 110,
    left: 20,
    right: 20,
    height: 50,
    backgroundColor: "#16A34A",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  joinBtn: {
    marginTop: 15,
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
});
