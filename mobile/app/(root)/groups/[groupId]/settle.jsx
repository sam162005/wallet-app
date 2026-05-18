import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "@react-navigation/native";

import { fetchSettlement } from "@/services/settlement.api";
import { fetchUser } from "@/services/user.api";
import { fetchGroupById } from "@/services/group.api";
import { COLORS } from "@/constants/colors";

export default function SettlementScreen() {
  const { user } = useUser();
  const router = useRouter();
  const params = useLocalSearchParams();
  const groupId = params.groupId;

  const currentUserId = user?.id;

  const [items, setItems] = useState([]);
  const [nameMap, setNameMap] = useState({});
  const [upiMap, setUpiMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [groupId])
  );

  /* ---------------- LOAD SETTLEMENT ---------------- */
  const load = async () => {
    try {
      setLoading(true);

      // 1️⃣ balances from backend
      const balances = await fetchSettlement(groupId);

      // 2️⃣ group for users + guests
      const group = await fetchGroupById(groupId);

      const nameTemp = {};
      const upiTemp = {};

      // registered users
      for (const userId of group.members) {
        const u = await fetchUser(userId);

        nameTemp[userId] =
          userId === currentUserId
            ? "You"
            : u.email.split("@")[0];

        upiTemp[userId] = u.upiId || null;
      }

      // guests
      group.guests?.forEach((g) => {
        nameTemp[g.guestId] = g.name;
      });

      setNameMap(nameTemp);
      setUpiMap(upiTemp);

      // 3️⃣ build settlement pairs
      const debtors = [];
      const creditors = [];

      Object.entries(balances).forEach(([id, amt]) => {
        if (amt < 0) debtors.push({ id, amt: Math.abs(amt) });
        if (amt > 0) creditors.push({ id, amt });
      });

      const res = [];
      let i = 0,
        j = 0;

      while (i < debtors.length && j < creditors.length) {
        const payAmt = Math.min(
          debtors[i].amt,
          creditors[j].amt
        );

        res.push({
          id: `${debtors[i].id}_${creditors[j].id}_${payAmt}`,
          from: debtors[i].id,
          to: creditors[j].id,
          amount: payAmt,
          fromType: debtors[i].id.startsWith("guest_")
            ? "guest"
            : "user",
        });

        debtors[i].amt -= payAmt;
        creditors[j].amt -= payAmt;

        if (debtors[i].amt === 0) i++;
        if (creditors[j].amt === 0) j++;
      }

      setItems(res);
    } catch (err) {
      console.error("Settlement load error", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- LOADING ---------------- */
  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  /* ---------------- EMPTY STATE ---------------- */
  if (!loading && items.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Ionicons
          name="checkmark-done-circle"
          size={64}
          color="#2E7D32"
        />
        <Text
          style={{
            marginTop: 12,
            fontSize: 16,
            color: COLORS.textLight,
          }}
        >
          Everyone is settled 🎉
        </Text>
      </View>
    );
  }

  /* ---------------- UI ---------------- */
  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: COLORS.background }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 10 }}>
        Settle Up
      </Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isCurrentUserDebtor =
            item.from === currentUserId;
          const isGuest = item.fromType === "guest";
          const receiverUpi = upiMap[item.to];

          return (
            <View
              style={{
                backgroundColor: "#fff",
                padding: 16,
                borderRadius: 14,
                marginTop: 12,
                shadowColor: "#000",
                shadowOpacity: 0.05,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <Text style={{ fontWeight: "600" }}>
                {nameMap[item.from]} → {nameMap[item.to]}
              </Text>

              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 16,
                  marginTop: 4,
                }}
              >
                ₹{Math.round(item.amount)}
              </Text>

              {/* GUEST INFO */}
              {isGuest && (
                <Text
                  style={{
                    fontSize: 12,
                    color: "#999",
                    marginTop: 4,
                  }}
                >
                  Guest payment (cash / offline)
                </Text>
              )}

              {/* PAY BUTTON */}
              {isCurrentUserDebtor && !isGuest && (
                <TouchableOpacity
                  disabled={!receiverUpi}
                  onPress={() =>
                    router.push({
                      pathname: `/groups/${groupId}/pay`,
                      params: {
                        to: item.to,
                        toName: nameMap[item.to],
                        amount: item.amount,
                        upiId: receiverUpi || "",
                        groupId,
                      },
                    })
                  }
                  style={{ marginTop: 10 }}
                >
                  <LinearGradient
                    colors={
                      receiverUpi
                        ? [COLORS.primary, "#424140"]
                        : ["#ccc", "#aaa"]
                    }
                    style={{
                      paddingVertical: 12,
                      borderRadius: 10,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontWeight: "600",
                        fontSize: 15,
                      }}
                    >
                      {receiverUpi ? "Pay via UPI" : "UPI Not Added"}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}
