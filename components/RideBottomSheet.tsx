import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import React, { forwardRef, useMemo } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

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
        <BottomSheetView style={styles.content}>
          <Text style={styles.title}>Ride to {destination}</Text>

          <Text style={styles.status}>Status: {rideStatus.toUpperCase()}</Text>

          <Text style={styles.timer}>Expires in: {formattedTime}</Text>

          {notification ? (
            <View style={styles.notificationBox}>
              <Text style={styles.notificationText}>{notification}</Text>
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>Members</Text>

          <FlatList
            data={members}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <View style={styles.memberCard}>
                <Text>{item}</Text>
              </View>
            )}
          />

          <View style={styles.costCard}>
            <Text>Total Fare: ₵{totalFare.toFixed(2)}</Text>

            <Text>Each Pays: ₵{splitFare.toFixed(2)}</Text>

            <Text style={styles.savings}>Save: ₵{savings.toFixed(2)}</Text>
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

  title: {
    fontSize: 24,
    fontWeight: "bold",
  },

  status: {
    marginTop: 10,
    color: "#2563EB",
    fontWeight: "600",
  },

  timer: {
    marginTop: 5,
    color: "#DC2626",
    fontWeight: "600",
  },

  notificationBox: {
    marginTop: 15,
    backgroundColor: "#DBEAFE",
    padding: 12,
    borderRadius: 10,
  },

  notificationText: {
    color: "#1D4ED8",
  },

  sectionTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "600",
  },

  memberCard: {
    backgroundColor: "#F1F5F9",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },

  costCard: {
    marginTop: 20,
    backgroundColor: "#F8FAFC",
    padding: 15,
    borderRadius: 12,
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
  },

  cancelBtn: {
    marginTop: 10,
    backgroundColor: "#DC2626",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
