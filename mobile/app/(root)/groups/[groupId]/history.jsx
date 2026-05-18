import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { fetchGroupExpenses } from "@/services/expense.api";
import { fetchUser } from "@/services/user.api";
import { fetchGroupById } from "@/services/group.api";
import { COLORS } from "@/constants/colors";

export default function ExpenseHistoryScreen() {
  const params = useLocalSearchParams();
  const groupId = params.groupId;

  const [expenses, setExpenses] = useState([]);
  const [nameMap, setNameMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);

      // 1️⃣ Load expenses
      const data = await fetchGroupExpenses(groupId);

      // 2️⃣ Load group (for guests)
      const group = await fetchGroupById(groupId);

      const map = {};

      // registered users
      for (const userId of group.members) {
        const u = await fetchUser(userId);
        map[userId] = u.email.split("@")[0];
      }

      // guests
      group.guests?.forEach((g) => {
        map[g.guestId] = `${g.name} (Guest)`;
      });

      setNameMap(map);
      setExpenses(data);
    } catch (err) {
      console.error("History load failed", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (expenses.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Ionicons
          name="receipt-outline"
          size={60}
          color={COLORS.textLight}
        />
        <Text style={{ marginTop: 10, color: COLORS.textLight }}>
          No expenses yet
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: COLORS.background }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 10 }}>
        Expense History
      </Text>

      <FlatList
        data={expenses}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: "#fff",
              padding: 16,
              borderRadius: 14,
              marginBottom: 12,
              elevation: 2,
            }}
          >
            <Text style={{ fontWeight: "600", fontSize: 16 }}>
              {item.description}
            </Text>

            <Text style={{ color: COLORS.textLight, marginTop: 4 }}>
              Paid by {nameMap[item.paidBy.id] || "Someone"}
            </Text>

            <Text
              style={{
                fontWeight: "700",
                marginTop: 6,
                fontSize: 16,
              }}
            >
              ₹{Math.round(item.amount)}
            </Text>

            <Text style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
