import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useUser } from "@clerk/clerk-expo";

import apiClient from "@/services/apiClient";
import { COLORS } from "@/constants/colors";

export default function NotificationScreen() {
  const { user } = useUser();
  const router = useRouter();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) loadNotifications();
  }, [user]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(
        `/notifications/user/${user.id}`
      );
      setNotifications(res.data || []);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await apiClient.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, read: true } : n
        )
      );
    } catch {}
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      
      {/* 🔽 TEMP TOP SPACER (PULL CONTENT DOWN) */}
      <View style={{ height: 60 }} />

      {/* ================= HEADER ================= */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 14,
          borderBottomWidth: 1,
          borderBottomColor: "#eee",
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons
            name="arrow-back"
            size={24}
            color={COLORS.text}
          />
        </TouchableOpacity>

        <Text
          style={{
            fontSize: 22,
            fontWeight: "700",
            marginLeft: 12,
            color: COLORS.text,
          }}
        >
          Notifications
        </Text>
      </View>

      {/* ================= LIST ================= */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{
          padding: 16,
          flexGrow: notifications.length === 0 ? 1 : 0,
        }}
        ListEmptyComponent={
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Ionicons
              name="notifications-off-outline"
              size={64}
              color={COLORS.textLight}
            />
            <Text
              style={{
                marginTop: 12,
                color: COLORS.textLight,
                fontSize: 16,
              }}
            >
              No notifications yet
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              markAsRead(item._id);
              if (item.groupId) {
                router.push(`/groups/${item.groupId}`);
              }
            }}
            style={{
              backgroundColor: item.isRead
                ? COLORS.card
                : "#E3F2FD",
              padding: 16,
              borderRadius: 16,
              marginBottom: 12,
              elevation: 3,
            }}
          >
            <Text
              style={{
                fontWeight: "700",
                fontSize: 16,
                marginBottom: 4,
                color: COLORS.text,
              }}
            >
              {item.title}
            </Text>

            <Text
              style={{
                color: COLORS.textLight,
                fontSize: 14,
              }}
            >
              {item.message}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
