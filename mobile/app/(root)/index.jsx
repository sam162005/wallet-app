import { useUser } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import {
  Alert,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
  Modal,
} from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";

import apiClient from "@/services/apiClient";
import { SignOutButton } from "@/components/SignOutButton";
import { useTransactions } from "@/hooks/useTransaction";
import PageLoader from "@/components/PageLoader";
import { styles } from "@/assets/styles/home.styles";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionItem } from "@/components/TransactionItem";
import NoTransactionsFound from "@/components/NoTransactionsFound";
import GroupCard from "@/components/GroupCard";

import { fetchUserGroups } from "@/services/group.api";
import { fetchUser } from "@/services/user.api";
import { COLORS } from "@/constants/colors";

export default function Page() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const userId = user?.id;

  const [refreshing, setRefreshing] = useState(false);
  const [groups, setGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [upiId, setUpiId] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [notifVisible, setNotifVisible] = useState(false);

  const {
    transactions,
    summary,
    isLoading,
    loadData,
    deleteTransaction,
  } = useTransactions(userId);

  useEffect(() => {
    if (user) {
      apiClient.post("/users/sync", {
        clerkUserId: user.id,
        email: user.emailAddresses[0].emailAddress,
      });
    }
  }, [user]);

  useEffect(() => {
    if (userId) {
      loadData();
      loadGroups();
      loadUserProfile();
      loadNotifications();
    }
  }, [userId]);

  const loadGroups = async () => {
    try {
      setGroupsLoading(true);
      const data = await fetchUserGroups(userId);
      setGroups(data);
    } finally {
      setGroupsLoading(false);
    }
  };

  const loadUserProfile = async () => {
    try {
      const data = await fetchUser(userId);
      setUpiId(data?.upiId || null);
    } catch {
      setUpiId(null);
    }
  };

  const loadNotifications = async () => {
    try {
      const res = await apiClient.get(`/notifications/user/${userId}`);
      setNotifications(res.data || []);
    } catch {}
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = async () => {
    try {
      await Promise.all(
        notifications
          .filter(n => !n.read)
          .map(n => apiClient.put(`/notifications/${n._id}/read`))
      );
      loadNotifications();
    } catch {}
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      loadData(),
      loadGroups(),
      loadUserProfile(),
      loadNotifications(),
    ]);
    setRefreshing(false);
  };

  if (!isLoaded) return <PageLoader />;

  const username = user.emailAddresses[0].emailAddress.split("@")[0];

  return (
    <View style={styles.container}>
      <View style={styles.content}>

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => router.push("/profile")}
              style={styles.profileIconButton}
            >
              <Ionicons name="person-circle" size={48} color={COLORS.primary} />
            </TouchableOpacity>

            <View style={styles.userInfoContainer}>
              <Text style={styles.welcomeText}>Welcome back</Text>
              <Text style={styles.usernameText}>{username}</Text>

              <TouchableOpacity onPress={() => router.push("/profile")}>
                <View style={styles.upiStatusContainer}>
                  <Ionicons
                    name={upiId ? "checkmark-circle" : "alert-circle-outline"}
                    size={14}
                    color={upiId ? "#2E7D32" : "#C62828"}
                  />
                  <Text
                    style={[
                      styles.upiStatusText,
                      { color: upiId ? "#2E7D32" : "#C62828" },
                    ]}
                  >
                    {upiId ? "UPI Connected" : "Setup UPI"}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={() => {
                setNotifVisible(true);
                markAllRead();
              }}
              style={styles.iconButton}
            >
              <Ionicons name="notifications" size={24} color={COLORS.primary} />
              {unreadCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/create")}
              style={styles.addTransactionButton}
            >
              <Ionicons name="add" size={24} color={COLORS.white} />
            </TouchableOpacity>

            <SignOutButton />
          </View>
        </View>

        {/* BALANCE */}
        <BalanceCard summary={summary} />

        {/* GROUPS */}
        <View style={styles.groupsSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Ionicons name="people" size={22} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>My Groups</Text>
            </View>

            <TouchableOpacity
              onPress={() => router.push("/groups/create")}
              style={styles.createGroupButton}
            >
              <Ionicons name="add" size={20} color={COLORS.primary} />
              <Text style={styles.createGroupText}>Create</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={groups}
            keyExtractor={(item) => item._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.groupsList}
            renderItem={({ item }) => (
              <GroupCard
                group={item}
                onPress={() => router.push(`/groups/${item._id}`)}
              />
            )}
          />
        </View>

        {/* 🔄 RECENT TRANSACTIONS HEADER (UPDATED) */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <TouchableOpacity
              onPress={loadData}
              style={{ marginRight: 8 }}
            >
              <Ionicons
                name="refresh"
                size={20}
                color={COLORS.primary}
              />
            </TouchableOpacity>

            <Ionicons name="receipt" size={22} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
          </View>
        </View>
      </View>

      {/* TRANSACTIONS LIST */}
      <FlatList
        data={transactions || []}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TransactionItem
            item={item}
            onDelete={(id) =>
              Alert.alert(
                "Delete Transaction",
                "Are you sure you want to delete this transaction?",
                [
                  { text: "Cancel", style: "cancel" },
                  { text: "Delete", style: "destructive", onPress: () => deleteTransaction(id) },
                ]
              )
            }
          />
        )}
        ItemSeparatorComponent={() => (
          <View style={styles.transactionSeparator} />
        )}
        contentContainerStyle={styles.transactionsListContent}
        ListEmptyComponent={
          isLoading ? <PageLoader /> : <NoTransactionsFound />
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />

      {/* NOTIFICATIONS MODAL */}
      <Modal visible={notifVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <TouchableOpacity onPress={() => setNotifVisible(false)}>
                <Ionicons name="close-circle" size={28} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={notifications}
              keyExtractor={(n) => n._id}
              renderItem={({ item }) => (
                <View
                  style={[
                    styles.notificationItem,
                    { backgroundColor: item.read ? "#f5f5f5" : "#e3f2fd" },
                  ]}
                >
                  <Text style={styles.notificationTitle}>{item.title}</Text>
                  <Text style={styles.notificationMessage}>{item.message}</Text>
                </View>
              )}
              ListEmptyComponent={
                <Text style={{ marginTop: 20 }}>No notifications</Text>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
