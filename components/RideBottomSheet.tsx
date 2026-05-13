import { Ionicons } from "@expo/vector-icons";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import React, { forwardRef, useMemo } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";

const getStatusIcon = (status: string) => {
  switch (status) {
    case "waiting":
      return "hourglass";
    case "meeting_up":
      return "people";
    case "trip_started":
      return "car";
    case "all_arrived":
      return "checkmark-circle";
    case "trip_completed":
      return "flag";
    default:
      return "information-circle";
  }
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "waiting":
      return { backgroundColor: "#F59E0B" }; // Amber
    case "meeting_up":
      return { backgroundColor: "#3B82F6" }; // Blue
    case "trip_started":
      return { backgroundColor: "#10B981" }; // Green
    case "all_arrived":
      return { backgroundColor: "#8B5CF6" }; // Purple
    case "trip_completed":
      return { backgroundColor: "#06B6D4" }; // Cyan
    default:
      return { backgroundColor: "#6B7280" }; // Gray
  }
};

type Props = {
  destination: string;
  members: string[];
  totalFare: number;
  splitFare: number;
  savings: number;
  rideStatus: string;
  formattedTime: string;
  notification: string;
  confirmRide: () => void;
  cancelRide: () => void;
};

const RideBottomSheet = forwardRef<BottomSheet, Props>(
  (
    {
      destination,
      members,
      totalFare,
      splitFare,
      savings,
      rideStatus,
      formattedTime,
      notification,
      confirmRide,
      cancelRide,
    },
    ref,
  ) => {
    const snapPoints = useMemo(() => ["25%", "50%", "85%"], []);
    const seatProgress = (members.length / 4) * 100;

    return (
      <BottomSheet
        ref={ref}
        index={0}
        snapPoints={snapPoints}
        enablePanDownToClose={false}
        style={styles.sheet}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.background}
      >
        <Animated.View entering={FadeIn.duration(1000)} style={{ flex: 1 }}>
          <BottomSheetView style={styles.content}>
            {/* Header Section */}
            <View style={styles.headerCard}>
              <View style={styles.titleRow}>
                <Ionicons name="location" size={24} color="#2563EB" />
                <Text style={styles.title}>Ride to {destination}</Text>
              </View>
              <View style={styles.statusRow}>
                <View style={[styles.statusBadge, getStatusStyle(rideStatus)]}>
                  <Ionicons
                    name={getStatusIcon(rideStatus)}
                    size={16}
                    color="#fff"
                  />
                  <Text style={styles.statusText}>
                    {rideStatus.toUpperCase()}
                  </Text>
                </View>
                <View style={styles.timerCard}>
                  <Ionicons name="time" size={16} color="#DC2626" />
                  <Text style={styles.timerText}>{formattedTime}</Text>
                </View>
              </View>
            </View>

            {notification ? (
              <Animated.View
                entering={FadeInDown.duration(800)}
                exiting={FadeOut.duration(500)}
                style={styles.notificationBox}
              >
                <Ionicons
                  name="information-circle"
                  size={20}
                  color="#1D4ED8"
                  style={styles.notificationIcon}
                />
                <Text style={styles.notificationText}>{notification}</Text>
              </Animated.View>
            ) : null}
            <Text style={styles.sectionTitle}>Members ({members.length})</Text>
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressText}>Seats Filled</Text>
                <Text style={styles.progressCount}>{members.length}/4</Text>
              </View>
              <View style={styles.progressBarBackground}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${seatProgress}%`,
                    },
                  ]}
                />
              </View>
              <Animated.Text entering={FadeIn} style={styles.searchingText}>
                {members.length < 4
                  ? "Searching for more riders..."
                  : "Ride is full 🚗"}
              </Animated.Text>
            </View>
            <View style={styles.membersGrid}>
              {members.map((member, index) => (
                <Animated.View
                  key={index}
                  entering={FadeInDown.delay(index * 120)}
                  style={styles.memberCard}
                >
                  <Ionicons
                    name="person-circle"
                    size={28}
                    color="#2563EB"
                    style={styles.memberIcon}
                  />
                  <Text style={styles.memberText}>{member}</Text>
                  {member === "You" && (
                    <Ionicons
                      name="star"
                      size={16}
                      color="#F59E0B"
                      style={styles.starIcon}
                    />
                  )}
                </Animated.View>
              ))}
            </View>
            <View style={styles.costCard}>
              <View style={styles.costRow}>
                <Ionicons name="cash" size={20} color="#374151" />
                <Text style={styles.costText}>
                  Total Fare: ₵{totalFare.toFixed(2)}
                </Text>
              </View>
              <View style={styles.costRow}>
                <Ionicons name="people" size={20} color="#374151" />
                <Text style={styles.costText}>
                  Each Pays: ₵{splitFare.toFixed(2)}
                </Text>
              </View>
              <View style={styles.costRow}>
                <Ionicons name="trending-down" size={20} color="#16A34A" />
                <Text style={[styles.costText, styles.savings]}>
                  Save: ₵{savings.toFixed(2)}
                </Text>
              </View>
            </View>
            {rideStatus === "waiting" && (
              <TouchableOpacity style={styles.confirmBtn} onPress={confirmRide}>
                <Text style={styles.btnText}>Confirm Ride</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.cancelBtn} onPress={cancelRide}>
              <Text style={styles.btnText}>Cancel Ride</Text>
            </TouchableOpacity>
          </BottomSheetView>
        </Animated.View>
      </BottomSheet>
    );
  },
);

export default RideBottomSheet;

const styles = StyleSheet.create({
  sheet: {
    elevation: 50,
    zIndex: 999,
  },

  handle: {
    backgroundColor: "#CBD5E1",
    width: 60,
  },

  background: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },

  content: {
    flex: 1,
    padding: 20,
  },

  headerCard: {
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1F2937",
    marginLeft: 8,
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
    marginLeft: 4,
  },

  timerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#FECACA",
  },

  timerText: {
    color: "#DC2626",
    fontWeight: "bold",
    fontSize: 14,
    marginLeft: 4,
  },

  notificationBox: {
    marginTop: 15,
    backgroundColor: "#DBEAFE",
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  notificationIcon: {
    marginRight: 8,
  },

  notificationText: {
    color: "#1D4ED8",
    fontSize: 14,
    flex: 1,
  },

  sectionTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
  },

  membersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 10,
  },

  memberCard: {
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    width: "48%", // For 2 columns
  },

  memberIcon: {
    marginRight: 8,
  },

  memberText: {
    fontSize: 14,
    color: "#374151",
    flex: 1,
  },

  starIcon: {
    marginLeft: 4,
  },

  costCard: {
    marginTop: 20,
    backgroundColor: "#F9FAFB",
    padding: 15,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  costRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  costText: {
    fontSize: 16,
    color: "#374151",
    marginLeft: 8,
  },

  savings: {
    marginTop: 5,
    color: "#16A34A",
    fontWeight: "bold",
  },

  confirmBtn: {
    marginTop: 20,
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  cancelBtn: {
    marginTop: 10,
    backgroundColor: "#DC2626",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  progressContainer: {
    marginTop: 20,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  progressText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },

  progressCount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2563EB",
  },

  progressBarBackground: {
    marginTop: 10,
    height: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },

  progressBarFill: {
    height: "100%",
    backgroundColor: "#2563EB",
    borderRadius: 20,
  },

  searchingText: {
    marginTop: 10,
    color: "#64748B",
    fontSize: 14,
  },
});
