import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";

import apiClient from "@/services/apiClient";
import { createGroup } from "@/services/group.api";
import { COLORS } from "@/constants/colors";

export default function CreateGroupScreen() {
  const router = useRouter();
  const { user } = useUser();

  const [groupName, setGroupName] = useState("");

  // Registered users
  const [email, setEmail] = useState("");
  const [members, setMembers] = useState([
    {
      clerkUserId: user.id,
      email: user.emailAddresses[0].emailAddress,
    },
  ]);

  // Guest users
  const [guestName, setGuestName] = useState("");
  const [guests, setGuests] = useState([]);

  const [loading, setLoading] = useState(false);

  /* ---------------- ADD REGISTERED MEMBER ---------------- */
  const addMember = async () => {
    if (!email.trim()) return;

    try {
      const res = await apiClient.get(
        `/users/email/${email.toLowerCase()}`
      );
      const foundUser = res.data;

      const exists = members.some(
        (m) => m.clerkUserId === foundUser.clerkUserId
      );

      if (exists) {
        Alert.alert("Already added");
        return;
      }

      setMembers((prev) => [...prev, foundUser]);
      setEmail("");
    } catch {
      Alert.alert(
        "User not registered",
        "This email does not have an account"
      );
    }
  };

  /* ---------------- ADD GUEST ---------------- */
  const addGuest = () => {
    if (!guestName.trim()) return;

    const guest = {
      guestId: `g_${Date.now()}`,
      name: guestName.trim(),
    };

    setGuests((prev) => [...prev, guest]);
    setGuestName("");
  };

  /* ---------------- CREATE GROUP ---------------- */
  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert("Group name required");
      return;
    }

    if (members.length + guests.length < 2) {
      Alert.alert("Add at least one member or guest");
      return;
    }

    const payload = {
      name: groupName,
      members: members.map((m) => m.clerkUserId),
      guests,
      createdBy: user.id,
    };

    try {
      setLoading(true);
      const group = await createGroup(payload);

      Alert.alert("Success", "Group created");
      router.replace(`/groups/${group._id}`);
    } catch (err) {
      Alert.alert("Error", "Failed to create group");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: COLORS.background }}>
      {/* HEADER */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 24 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={26} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: "bold", marginLeft: 12 }}>
          Create Group
        </Text>
      </View>

      {/* GROUP NAME */}
      <Text style={label}>Group Name</Text>
      <TextInput
        placeholder="Eg: Trip to Goa"
        value={groupName}
        onChangeText={setGroupName}
        style={input}
      />

      {/* ADD MEMBER */}
      <Text style={label}>Add Member (Email)</Text>
      <View style={{ flexDirection: "row", marginBottom: 12 }}>
        <TextInput
          placeholder="sam@gmail.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={[input, { flex: 1, marginBottom: 0 }]}
        />
        <TouchableOpacity
          onPress={addMember}
          style={addBtn}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ADD GUEST */}
      <Text style={label}>Add Guest (Name)</Text>
      <View style={{ flexDirection: "row", marginBottom: 16 }}>
        <TextInput
          placeholder="Taxi Driver"
          value={guestName}
          onChangeText={setGuestName}
          style={[input, { flex: 1, marginBottom: 0 }]}
        />
        <TouchableOpacity
          onPress={addGuest}
          style={addBtn}
        >
          <Ionicons name="person-add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* MEMBERS LIST */}
      <Text style={label}>Members</Text>
      <FlatList
        data={[...members, ...guests]}
        keyExtractor={(item) =>
          item.clerkUserId || item.guestId
        }
        renderItem={({ item }) => (
          <View style={listItem}>
            <Text>
              {"email" in item ? item.email : `${item.name} (Guest)`}
            </Text>
          </View>
        )}
      />

      {/* CREATE BUTTON */}
      <TouchableOpacity
        onPress={handleCreateGroup}
        disabled={loading}
        style={{
          backgroundColor: COLORS.primary,
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: "center",
          marginTop: 20,
          opacity: loading ? 0.7 : 1,
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
          {loading ? "Creating..." : "Create Group"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/* ---------- styles ---------- */
const input = {
  backgroundColor: COLORS.card,
  padding: 14,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: COLORS.border,
  marginBottom: 16,
  color: COLORS.text,
  placeholderTextColor: COLORS.textSecondary,
};

const label = {
  fontSize: 14,
  fontWeight: "500",
  marginBottom: 6,
  color: COLORS.text,
};

const addBtn = {
  marginLeft: 10,
  backgroundColor: COLORS.primary,
  paddingHorizontal: 14,
  borderRadius: 12,
  justifyContent: "center",
};

const listItem = {
  padding: 12,
  backgroundColor: COLORS.card,
  borderRadius: 12,
  marginBottom: 8,
};
