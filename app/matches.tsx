import { Ionicons } from "@expo/vector-icons";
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
import { RIDE_CONSTANTS } from "../constants";
import { MatchResult } from "../types";

const mockUsers = [
  { id: "1", name: "Kwame", destination: "East Legon" },
  { id: "2", name: "Kojo", destination: "East Legon" },
  { id: "3", name: "Ama", destination: "Airport" },
];

export default function MatchesScreen() {
  const [timeLeft, setTimeLeft] = useState<number>(
    RIDE_CONSTANTS.MATCHING_TIMEOUT,
  );
  const { destination } = useLocalSearchParams();
  const [rideStatus, setRideStatus] = useState("waiting");

  const searchText = (destination as string)?.toLowerCase().trim();

  // Mock match results with enhanced data
  const mockMatches: MatchResult[] = [
    {
      rider: {
        id: "1",
        name: "Kwame",
        destination: "East Legon",
        location: { latitude: 5.67, longitude: -0.17 },
        status: "available",
      },
      matchPercentage: 92,
      estimatedSavings: 15.5,
      estimatedPickupTime: 8,
      distance: 2.3,
    },
    {
      rider: {
        id: "2",
        name: "Ama",
        destination: "Airport",
        location: { latitude: 5.6, longitude: -0.19 },
        status: "available",
      },
      matchPercentage: 81,
      estimatedSavings: 12.75,
      estimatedPickupTime: 12,
      distance: 3.1,
    },
    {
      rider: {
        id: "3",
        name: "Kojo",
        destination: "East Legon",
        location: { latitude: 5.66, longitude: -0.18 },
        status: "available",
      },
      matchPercentage: 78,
      estimatedSavings: 11.25,
      estimatedPickupTime: 6,
      distance: 1.8,
    },
  ];

  const matchedUsers = mockMatches.filter((match) =>
    match.rider.destination.toLowerCase().includes(searchText),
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

    const availableUsers = matchedUsers.map((match) => match.rider.name);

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
  }, [rideStatus, matchedUsers]);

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

      {/* MATCH RESULTS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Available Matches ({matchedUsers.length})
        </Text>

        <FlatList
          data={matchedUsers}
          keyExtractor={(item) => item.rider.id}
          renderItem={({ item }) => (
            <View style={styles.matchCard}>
              <View style={styles.matchHeader}>
                <View style={styles.riderInfo}>
                  <Ionicons name="person-circle" size={32} color="#2563EB" />
                  <View style={styles.riderDetails}>
                    <Text style={styles.riderName}>{item.rider.name}</Text>
                    <Text style={styles.riderDestination}>
                      To {item.rider.destination}
                    </Text>
                  </View>
                </View>
                <View style={styles.matchScore}>
                  <Text style={styles.matchPercentage}>
                    {item.matchPercentage}%
                  </Text>
                  <Text style={styles.matchLabel}>Match</Text>
                </View>
              </View>

              <View style={styles.matchStats}>
                <View style={styles.statItem}>
                  <Ionicons name="cash" size={16} color="#16A34A" />
                  <Text style={styles.statText}>
                    Save ₵{item.estimatedSavings.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="time" size={16} color="#F59E0B" />
                  <Text style={styles.statText}>
                    {item.estimatedPickupTime} min
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="location" size={16} color="#6B7280" />
                  <Text style={styles.statText}>
                    {item.distance.toFixed(1)} km
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.inviteBtn}
                onPress={() => {
                  // TODO: Send invitation to rider
                  Alert.alert(
                    "Invitation Sent",
                    `Invitation sent to ${item.rider.name}!`,
                  );
                }}
              >
                <Text style={styles.inviteBtnText}>Send Invite</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="search" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>No matches found</Text>
              <Text style={styles.emptySubtext}>
                Try adjusting your destination
              </Text>
            </View>
          }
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
    fontWeight: "500",
  },
  matchCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  matchHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  riderInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  riderDetails: {
    marginLeft: 12,
    flex: 1,
  },
  riderName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
  },
  riderDestination: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  matchScore: {
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1FAE5",
  },
  matchPercentage: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#166534",
  },
  matchLabel: {
    fontSize: 12,
    color: "#166534",
    marginTop: 2,
  },
  matchStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 2,
  },
  statText: {
    fontSize: 12,
    color: "#374151",
    marginLeft: 4,
    fontWeight: "500",
  },
  inviteBtn: {
    backgroundColor: "#2563EB",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  inviteBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  emptyState: {
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 8,
  },
});
