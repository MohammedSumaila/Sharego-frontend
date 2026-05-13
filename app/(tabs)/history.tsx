import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

const mockHistory = [
  {
    id: "1",
    destination: "East Legon",
    date: "May 10, 2026",
    members: 3,
    amountSaved: 18,
  },
  {
    id: "2",
    destination: "Airport",
    date: "May 8, 2026",
    members: 2,
    amountSaved: 10,
  },
  {
    id: "3",
    destination: "Madina",
    date: "May 5, 2026",
    members: 4,
    amountSaved: 25,
  },
];

export default function HistoryScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ride History</Text>

      <FlatList
        data={mockHistory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.destination}>{item.destination}</Text>

            <Text style={styles.date}>{item.date}</Text>

            <Text>Riders: {item.members}</Text>

            <Text style={styles.saved}>Saved ₵{item.amountSaved}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingTop: 70,
    paddingHorizontal: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 18,
    marginBottom: 15,
  },

  destination: {
    fontSize: 20,
    fontWeight: "bold",
  },

  date: {
    marginTop: 5,
    color: "#64748B",
  },

  saved: {
    marginTop: 10,
    color: "#16A34A",
    fontWeight: "bold",
  },
});
