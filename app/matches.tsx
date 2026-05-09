import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const mockUsers = [
  { id: "1", name: "Kwame", destination: "East Legon" },
  { id: "2", name: "Kojo", destination: "East Legon" },
  { id: "3", name: "Ama", destination: "Airport" },
];

export default function MatchesScreen() {
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const { destination } = useLocalSearchParams();
  const [rideStatus, setRideStatus] = useState("waiting");

  const searchText = (destination as string)?.toLowerCase().trim();

  const matchedUsers = mockUsers.filter((user) =>
    user.destination.toLowerCase().includes(searchText),
  );

  useEffect(() => {
    if (timeLeft <= 0) {
      setRideStatus("expired");

      Alert.alert("Ride Expired", "No confirmation was made in time.");

      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  {
    /* fake user join notification */
  }
  useEffect(() => {
    if (rideStatus !== "waiting") return;

    const availableUsers = matchedUsers.map((u) => u.name);

    let currentIndex = 0;

    const joinInterval = setInterval(() => {
      if (currentIndex >= availableUsers.length) {
        clearInterval(joinInterval);
        return;
      }

      const newUser = availableUsers[currentIndex];

      setMembers((prev) => {
        if (prev.includes(newUser)) return prev;

        if (prev.length >= 4) {
          clearInterval(joinInterval);
          return prev;
        }

        return [...prev, newUser];
      });

      setNotification(`${newUser} joined the ride 🚗`);

      setTimeout(() => {
        setNotification("");
      }, 3000);

      currentIndex++;
    }, 5000); // every 5 seconds

    return () => clearInterval(joinInterval);
  }, [rideStatus]);

  const [members, setMembers] = useState<string[]>(["You"]);
  const [notification, setNotification] = useState("");

  // Pricing Logic
  const totalFare = 40;
  const splitFare = totalFare / members.length;
  const savings = totalFare - splitFare;

  // timer logic
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const formattedTime = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;

  const confirmRide = () => {
    if (members.length < 2) {
      Alert.alert("Not enough members", "Need at least 2 people");
      return;
    }

    setRideStatus("confirmed");

    Alert.alert("Ride Confirmed 🚗", "Your ride is ready");
  };

  const cancelRide = () => {
    Alert.alert("Ride Cancelled");
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <Text style={styles.title}>Ride to {destination}</Text>

      {/* STATUS BADGE */}
      <View
        style={[
          styles.statusBadge,
          rideStatus === "confirmed"
            ? styles.confirmed
            : rideStatus === "expired"
              ? styles.expired
              : styles.waiting,
        ]}
      >
        <Text style={styles.statusText}>{rideStatus.toUpperCase()}</Text>
      </View>

      {/* TIMER */}
      <Text style={styles.timer}>Ride expires in: {formattedTime}</Text>

      {/* NOTIFICATION */}
      {notification ? (
        <View style={styles.notificationBox}>
          <Text style={styles.notificationText}>{notification}</Text>
        </View>
      ) : null}

      {/* MEMBERS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ride Members</Text>

        <FlatList
          data={members}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.memberCard}>
              <Text style={styles.memberName}>• {item}</Text>
            </View>
          )}
        />
      </View>

      {/* COST SUMMARY */}
      <View style={styles.costCard}>
        <Text style={styles.costTitle}>Cost Summary</Text>

        <Text style={styles.costText}>Total Ride: ₵{totalFare.toFixed(2)}</Text>

        <Text style={styles.costText}>Each Pays: ₵{splitFare.toFixed(2)}</Text>

        <Text style={styles.savings}>You Save: ₵{savings.toFixed(2)} 🎉</Text>
      </View>

      {/* BUTTONS */}
      {rideStatus === "waiting" && (
        <TouchableOpacity style={styles.confirmBtn} onPress={confirmRide}>
          <Text style={styles.btnText}>Confirm Ride</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.cancelBtn} onPress={cancelRide}>
        <Text style={styles.btnText}>Cancel Ride</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F8FAFC",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 50,
  },

  statusBadge: {
    alignSelf: "flex-start",
    marginTop: 15,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },

  waiting: {
    backgroundColor: "#FACC15",
  },

  confirmed: {
    backgroundColor: "#16A34A",
  },

  statusText: {
    color: "#fff",
    fontWeight: "bold",
  },

  section: {
    marginTop: 30,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 15,
  },

  memberCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },

  memberName: {
    fontSize: 16,
  },

  costCard: {
    marginTop: 25,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
  },

  costTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 10,
  },

  costText: {
    fontSize: 16,
    marginTop: 5,
  },

  savings: {
    marginTop: 15,
    fontSize: 18,
    fontWeight: "bold",
    color: "#16A34A",
  },

  confirmBtn: {
    marginTop: 30,
    backgroundColor: "#2563EB",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },

  cancelBtn: {
    marginTop: 15,
    backgroundColor: "#DC2626",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  expired: {
    backgroundColor: "#DC2626",
  },
  timer: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
    color: "#DC2626",
  },
  notificationBox: {
    marginTop: 15,
    backgroundColor: "#DBEAFE",
    padding: 12,
    borderRadius: 10,
  },

  notificationText: {
    color: "#1D4ED8",
    fontWeight: "600",
  },
});
