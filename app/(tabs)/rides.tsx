import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRide } from "../../context/RideContext";

export default function RidesScreen() {
  const { activeRide, setActiveRide, loadingRide } = useRide();

  if (loadingRide) {
    return (
      <View style={styles.center}>
        <Text>Loading ride...</Text>
      </View>
    );
  }

  if (!activeRide) {
    return (
      <View style={styles.center}>
        <Text>No Active Ride</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Active Ride</Text>

      <Text style={styles.label}>Destination: {activeRide.destination}</Text>

      <Text style={styles.label}>Status: {activeRide.status}</Text>

      <Text style={styles.membersTitle}>Members</Text>

      {activeRide.members.map((member, index) => (
        <Text key={index} style={styles.member}>
          • {member.username}
        </Text>
      ))}

      <TouchableOpacity
        style={styles.cancelBtn}
        onPress={() => setActiveRide(null)}
      >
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

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 50,
  },

  label: {
    marginTop: 15,
    fontSize: 18,
  },

  membersTitle: {
    marginTop: 25,
    fontSize: 20,
    fontWeight: "bold",
  },

  member: {
    marginTop: 10,
    fontSize: 16,
  },

  cancelBtn: {
    marginTop: 40,
    backgroundColor: "#DC2626",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
