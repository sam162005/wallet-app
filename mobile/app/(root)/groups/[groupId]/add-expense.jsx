import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
} from "react-native";
import { useState, useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";

import { fetchGroupById } from "@/services/group.api";
import { addExpense } from "@/services/expense.api";
import { fetchUser } from "@/services/user.api";
import { COLORS } from "@/constants/colors";

export default function AddExpenseScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { user } = useUser();

  const groupId = Array.isArray(params.groupId)
    ? params.groupId[0]
    : params.groupId;

  const [group, setGroup] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [splitType, setSplitType] = useState("equal"); // equal | exact | percentage
  const [splits, setSplits] = useState({});
  const [loading, setLoading] = useState(false);

  /* ---------------- LOAD GROUP ---------------- */
  useEffect(() => {
    loadGroup();
  }, []);

  const loadGroup = async () => {
    const data = await fetchGroupById(groupId);

    const userPromises = data.members.map((id) => fetchUser(id));
    const usersData = await Promise.all(userPromises);

    const users = usersData.map((user) => ({
      id: user.clerkUserId,
      type: "user",
      name: user.email,
    }));

    const guests =
      data.guests?.map((g) => ({
        id: g.guestId,
        type: "guest",
        name: g.name,
      })) || [];

    const all = [...users, ...guests];
    setParticipants(all);

    const map = {};
    all.forEach((p) => (map[p.id] = ""));
    setSplits(map);

    setGroup(data);
  };

  /* ---------------- SPLIT HANDLERS ---------------- */
  const updateSplit = (id, value) => {
    setSplits((p) => ({ ...p, [id]: value }));
  };

  /* ---------------- SUBMIT ---------------- */
  const handleAddExpense = async () => {
    if (!title.trim() || !amount) {
      Alert.alert("Error", "Fill all fields");
      return;
    }

    const total = Number(amount);
    let finalSplits = [];

    if (splitType === "equal") {
      const share = total / participants.length;
      finalSplits = participants.map((p) => ({
        ...p,
        amount: share,
      }));
    }

    if (splitType === "exact") {
      let sum = 0;
      finalSplits = participants.map((p) => {
        const amt = Number(splits[p.id] || 0);
        sum += amt;
        return { ...p, amount: amt };
      });

      if (sum !== total) {
        Alert.alert("Error", "Exact amounts must total to expense amount");
        return;
      }
    }

    if (splitType === "percentage") {
      let percentSum = 0;
      finalSplits = participants.map((p) => {
        const percent = Number(splits[p.id] || 0);
        percentSum += percent;
        return {
          ...p,
          amount: (total * percent) / 100,
        };
      });

      if (percentSum !== 100) {
        Alert.alert("Error", "Percentages must total 100%");
        return;
      }
    }

    const payload = {
      groupId,
      description: title,
      amount: total,
      splitType,
      paidBy: {
        id: user.id,
        type: "user",
        name: user.emailAddresses[0].emailAddress.split("@")[0],
      },
      splits: finalSplits,
    };

    try {
      setLoading(true);
      await addExpense(payload);
      Alert.alert("Success", "Expense added");
      router.replace(`/groups/${groupId}`);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  if (!group) return null;

  /* ---------------- UI ---------------- */
  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: COLORS.background }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          marginBottom: 8, // ✅ small space added here
        }}
      >
        Add Expense
      </Text>

      <TextInput
        placeholder="Expense title"
        value={title}
        onChangeText={setTitle}
        style={input}
      />

      <TextInput
        placeholder="Total amount"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        style={input}
      />

      {/* SPLIT TYPE */}
      <Text style={{ marginBottom: 6 }}>Split Type</Text>
      <View style={{ flexDirection: "row", marginBottom: 12 }}>
        {["equal", "exact", "percentage"].map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setSplitType(t)}
            style={{
              flex: 1,
              padding: 10,
              marginRight: 6,
              borderRadius: 10,
              backgroundColor:
                splitType === t ? COLORS.primary : COLORS.card,
            }}
          >
            <Text
              style={{
                textAlign: "center",
                color: splitType === t ? "#fff" : "#000",
              }}
            >
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* PARTICIPANTS */}
      <FlatList
        data={participants}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: COLORS.card,
              padding: 12,
              borderRadius: 10,
              marginBottom: 8,
            }}
          >
            <Text>
              {item.name} {item.type === "guest" && "(Guest)"}
            </Text>

            {splitType !== "equal" && (
              <TextInput
                placeholder={splitType === "percentage" ? "%" : "Amount"}
                keyboardType="numeric"
                value={splits[item.id]}
                onChangeText={(v) => updateSplit(item.id, v)}
                style={[input, { marginTop: 6 }]}
              />
            )}
          </View>
        )}
      />

      <TouchableOpacity
        onPress={handleAddExpense}
        disabled={loading}
        style={btn}
      >
        <Text style={{ color: "#fff", fontWeight: "600" }}>
          {loading ? "Adding..." : "Add Expense"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const input = {
  backgroundColor: "#fff",
  padding: 12,
  borderRadius: 10,
  marginBottom: 10,
};

const btn = {
  backgroundColor: COLORS.primary,
  padding: 16,
  borderRadius: 14,
  alignItems: "center",
};
