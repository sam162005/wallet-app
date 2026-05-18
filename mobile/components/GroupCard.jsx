import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const GroupCard = ({ group, onPress }) => {
  const memberCount =
    (group.members?.length || 0) + (group.guests?.length || 0);

  const hasGuests = group.guests?.length > 0;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* GROUP NAME */}
      <Text style={styles.title} numberOfLines={2}>
        {group.name}
      </Text>

      {/* MEMBERS */}
      <Text style={styles.members}>
        {memberCount} member{memberCount > 1 ? "s" : ""}
      </Text>

      {/* GUEST BADGE (STACKED, NOT INLINE) */}
      {hasGuests && (
        <View style={styles.guestBadge}>
          <Text style={styles.guestText}>Includes guests</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    marginRight: 14,
    borderRadius: 18,

    minWidth: 150,
    maxWidth: 180,

    // iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,

    // Android shadow
    elevation: 4,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 6,
  },

  members: {
    fontSize: 13,
    color: "#6B7280",
  },

  guestBadge: {
    marginTop: 6,
    alignSelf: "flex-start",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  guestText: {
    fontSize: 11,
    fontWeight: "500",
    color: "#374151",
  },
});

export default GroupCard;
