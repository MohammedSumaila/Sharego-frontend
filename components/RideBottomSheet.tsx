import { Ionicons } from "@expo/vector-icons";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import React, { forwardRef, useMemo } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";
import { MatchResult, RideEfficiency } from "../types";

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
    case "completed":
      return "flag";
    case "cancelled":
      return "close-circle";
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
    case "completed":
      return { backgroundColor: "#06B6D4" }; // Cyan
    case "cancelled":
      return { backgroundColor: "#EF4444" }; // Red
    default:
      return { backgroundColor: "#6B7280" }; // Gray
  }
};

type Props = {
  destination: string;
  members: {
    id: number;
    username: string;
  }[];
  totalFare: number;
  splitFare: number;
  savings: number;
  rideStatus: string;
  formattedTime: string;
  notification: string;
  confirmRide: () => void;
  cancelRide: () => void;
  startRide?: () => void;
  completeRide?: () => void;
  isCreator: boolean;
  rideActionLoading?: "confirm" | "start" | "complete" | "cancel" | null;
  rideEfficiency: RideEfficiency;
  availableMatches?: MatchResult[];
  onJoinMatch?: (match: MatchResult) => void;
  onLeaveRide?: () => void;
  onJoinRide?: () => void;
  onRemoveMember?: (memberId: number) => void;
  leavingRide?: boolean;
  joiningRide?: boolean;
  currentUsername?: string | null;
  creatorUsername?: string | null;
  removeMemberLoadingId?: number | null;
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
      startRide,
      completeRide,
      isCreator,
      rideActionLoading,
      rideEfficiency,
      availableMatches = [],
      onJoinMatch,
      onLeaveRide,
      onJoinRide,
      onRemoveMember,
      leavingRide,
      joiningRide,
      currentUsername,
      creatorUsername,
      removeMemberLoadingId,
    },
    ref,
  ) => {
    const snapPoints = useMemo(() => ["35%", "65%", "95%"], []);
    const seatProgress = (members.length / 4) * 100;

    const handleRemovePress = (memberId: number) => {
      Alert.alert("Remove member", "Remove this member from the ride?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => onRemoveMember?.(memberId),
        },
      ]);
    };

    const normalizeUsername = (value?: string | null) =>
      value?.trim().toLowerCase() || "";

    const isCurrentUser = (memberUsername: string) => {
      const normalizedMember = normalizeUsername(memberUsername);
      if (!normalizedMember) {
        return false;
      }

      if (!currentUsername) {
        return normalizedMember === "you";
      }

      return normalizedMember === normalizeUsername(currentUsername);
    };

    const isCurrentMember = members.some((member) =>
      isCurrentUser(member.username),
    );

    // Debug: log available matches passed from parent for troubleshooting
    console.log("RideBottomSheet availableMatches:", availableMatches);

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
          <BottomSheetScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            scrollEnabled={true}
          >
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
              {members.map((member, index) => {
                const isCreatorMember =
                  normalizeUsername(member.username) ===
                  normalizeUsername(creatorUsername);
                const canRemoveMember = isCreator && !isCreatorMember;

                return (
                  <Animated.View
                    key={member.id}
                    entering={FadeInDown.delay(index * 120)}
                    style={styles.memberCard}
                  >
                    <Ionicons
                      name="person-circle"
                      size={28}
                      color="#2563EB"
                      style={styles.memberIcon}
                    />
                    <View style={styles.memberInfo}>
                      <Text style={styles.memberText}>{member.username}</Text>
                      {isCreatorMember && (
                        <Ionicons
                          name="star"
                          size={16}
                          color="#F59E0B"
                          style={styles.starIcon}
                        />
                      )}
                    </View>
                    {canRemoveMember && (
                      <TouchableOpacity
                        style={styles.removeMemberBtn}
                        onPress={() => handleRemovePress(member.id)}
                        disabled={removeMemberLoadingId === member.id}
                      >
                        {removeMemberLoadingId === member.id ? (
                          <ActivityIndicator size="small" color="#DC2626" />
                        ) : (
                          <Ionicons name="close" size={14} color="#DC2626" />
                        )}
                      </TouchableOpacity>
                    )}
                  </Animated.View>
                );
              })}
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

            {/* Available Matches Section */}
            {rideStatus === "waiting" && availableMatches.length > 0 && (
              <View style={styles.matchesSection}>
                <Text style={styles.sectionTitle}>
                  Available Matches ({availableMatches.length})
                </Text>
                {availableMatches.map((match, index) => (
                  <Animated.View
                    key={match.rider.id}
                    entering={FadeInDown.delay(index * 100)}
                    style={styles.matchCard}
                  >
                    <View style={styles.matchHeader}>
                      <View style={styles.riderInfo}>
                        <Ionicons
                          name="person-circle"
                          size={32}
                          color="#2563EB"
                        />
                        <View style={styles.riderDetails}>
                          <Text style={styles.riderName}>
                            {match.rider.name}
                          </Text>
                          <Text
                            style={styles.riderDestination}
                            numberOfLines={1}
                          >
                            To {match.rider.destination}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.matchScore}>
                        <Text style={styles.matchPercentage}>
                          {match.matchPercentage}%
                        </Text>
                        <Text style={styles.matchLabel}>Match</Text>
                      </View>
                    </View>

                    <View style={styles.matchStats}>
                      <View style={styles.statItem}>
                        <Ionicons name="cash" size={16} color="#16A34A" />
                        <Text style={styles.statText}>
                          Save ₵{match.estimatedSavings.toFixed(2)}
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Ionicons name="time" size={16} color="#F59E0B" />
                        <Text style={styles.statText}>
                          {match.estimatedPickupTime} min
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Ionicons name="location" size={16} color="#6B7280" />
                        <Text style={styles.statText}>
                          {match.distance.toFixed(1)} km
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.joinMatchBtn}
                      onPress={() => onJoinMatch?.(match)}
                    >
                      <Text style={styles.joinMatchBtnText}>
                        Join This Ride
                      </Text>
                    </TouchableOpacity>
                  </Animated.View>
                ))}
              </View>
            )}

            {rideStatus === "waiting" && availableMatches.length === 0 && (
              <View style={styles.noMatchesBox}>
                <Text style={styles.noMatchesText}>
                  No compatible ride matches found yet. Try adjusting your
                  destination or wait for more riders.
                </Text>
              </View>
            )}
          </BottomSheetScrollView>

          {/* Fixed Buttons at Bottom */}
          <View style={styles.buttonContainer}>
            {isCreator ? (
              <>
                {rideStatus === "waiting" && (
                  <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={confirmRide}
                    disabled={rideActionLoading === "confirm"}
                  >
                    {rideActionLoading === "confirm" ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.btnText}>Confirm Ride</Text>
                    )}
                  </TouchableOpacity>
                )}

                {(rideStatus === "meeting_up" ||
                  rideStatus === "all_arrived") && (
                  <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={startRide}
                    disabled={rideActionLoading === "start"}
                  >
                    {rideActionLoading === "start" ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.btnText}>Start Trip</Text>
                    )}
                  </TouchableOpacity>
                )}

                {rideStatus === "trip_started" && (
                  <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={completeRide}
                    disabled={rideActionLoading === "complete"}
                  >
                    {rideActionLoading === "complete" ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.btnText}>Complete Ride</Text>
                    )}
                  </TouchableOpacity>
                )}

                {rideStatus !== "completed" && rideStatus !== "cancelled" && (
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={cancelRide}
                    disabled={rideActionLoading === "cancel"}
                  >
                    {rideActionLoading === "cancel" ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.btnText}>Cancel Ride</Text>
                    )}
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <View>
                <View style={styles.creatorInfoBox}>
                  <Text style={styles.creatorInfoText}>
                    Ride control actions are available only to the creator.
                  </Text>
                </View>

                {rideStatus !== "trip_started" &&
                  rideStatus !== "completed" &&
                  rideStatus !== "cancelled" &&
                  (isCurrentMember ? (
                    <TouchableOpacity
                      style={styles.leaveRideBtn}
                      onPress={onLeaveRide}
                      disabled={leavingRide}
                    >
                      {leavingRide ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={styles.btnText}>Leave Ride</Text>
                      )}
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.joinRideBtn}
                      onPress={onJoinRide}
                      disabled={joiningRide}
                    >
                      {joiningRide ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={styles.btnText}>Join Ride</Text>
                      )}
                    </TouchableOpacity>
                  ))}
              </View>
            )}
          </View>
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

  scrollView: {
    flex: 1,
    paddingHorizontal: 0,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 0,
    paddingBottom: 140, // Space for fixed buttons
  },

  buttonContainer: {
    position: "absolute" as const,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },

  headerCard: {
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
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
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginLeft: 8,
    flex: 1,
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
    marginTop: 16,
    marginBottom: 8,
    fontSize: 16,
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

  memberInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 6,
  },

  memberText: {
    fontSize: 14,
    color: "#374151",
    flex: 1,
  },

  starIcon: {
    marginLeft: 4,
  },

  removeMemberBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF2F2",
  },

  costCard: {
    marginTop: 14,
    marginBottom: 4,
    backgroundColor: "#F9FAFB",
    padding: 14,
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
    fontSize: 14,
    color: "#374151",
    marginLeft: 8,
    flex: 1,
  },

  savings: {
    marginTop: 5,
    color: "#16A34A",
    fontWeight: "bold",
  },

  confirmBtn: {
    marginTop: 0,
    marginBottom: 8,
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  cancelBtn: {
    marginTop: 0,
    marginBottom: 0,
    backgroundColor: "#DC2626",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  joinRideBtn: {
    marginTop: 10,
    marginBottom: 0,
    backgroundColor: "#10B981",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#10B981",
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

  creatorInfoBox: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F8FAFC",
  },

  creatorInfoText: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 20,
  },
  progressContainer: {
    marginTop: 10,
    marginBottom: 8,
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

  matchesSection: {
    marginTop: 12,
    marginBottom: 0,
  },

  matchCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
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
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },

  riderDestination: {
    fontSize: 12,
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
    marginBottom: 10,
    gap: 4,
  },

  statItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderRadius: 8,
    flex: 1,
    minWidth: 0,
  },

  statText: {
    fontSize: 11,
    color: "#374151",
    marginLeft: 3,
    fontWeight: "500",
    flexShrink: 1,
  },

  joinMatchBtn: {
    backgroundColor: "#2563EB",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  joinMatchBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  noMatchesBox: {
    marginTop: 12,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#F59E0B",
  },

  noMatchesText: {
    color: "#92400E",
    fontSize: 13,
    lineHeight: 18,
  },

  leaveRideBtn: {
    marginTop: 10,
    backgroundColor: "#F59E0B",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
});
