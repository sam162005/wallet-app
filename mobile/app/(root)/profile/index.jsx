import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";

import api from "@/services/apiClient";
import { COLORS } from "@/constants/colors";

export default function ProfileScreen() {
  const { user } = useUser();

  const [upiId, setUpiId] = useState("");
  const [existingUpi, setExistingUpi] = useState(null);
  const [loading, setLoading] = useState(false);

  /* 🔹 LOAD EXISTING UPI */
  useEffect(() => {
    if (user?.id) {
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    try {
      const res = await api.get(`/users/${user.id}`);
      const savedUpi = res.data?.upiId || "";
      setUpiId(savedUpi);
      setExistingUpi(savedUpi);
    } catch (err) {
      console.log("FETCH PROFILE ERROR:", err?.message);
    }
  };

  /* 🔹 SAVE / UPDATE UPI */
  const saveUpi = async () => {
    if (!upiId.trim()) {
      Alert.alert("Error", "Please enter a valid UPI ID");
      return;
    }

    try {
      setLoading(true);

      await api.put("/users/upi", {
        userId: user.id,
        upiId: upiId.trim(),
      });

      setExistingUpi(upiId.trim());

      Alert.alert(
        "Success",
        existingUpi ? "UPI ID updated successfully" : "UPI ID saved successfully"
      );
    } catch (err) {
      Alert.alert(
        "Error",
        err?.response?.data?.message || "Failed to save UPI ID"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: COLORS.background }}>
      {/* TITLE */}
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 24 }}>
        Profile
      </Text>

      {/* UPI LABEL */}
      <Text style={{ marginBottom: 6, color: COLORS.text }}>
        Your UPI ID
      </Text>

      {/* UPI INPUT */}
      <TextInput
        placeholder="eg: sam@okaxis"
        value={upiId}
        onChangeText={setUpiId}
        autoCapitalize="none"
        style={{
          backgroundColor: COLORS.card,
          padding: 14,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: COLORS.border,
          marginBottom: 12,
          color: COLORS.text,
        }}
      />

      {/* STATUS */}
      {existingUpi && (
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
          <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
          <Text style={{ marginLeft: 6, color: COLORS.success, fontSize: 13 }}>
            UPI connected
          </Text>
        </View>
      )}

      {/* SAVE / UPDATE BUTTON */}
      <TouchableOpacity
        onPress={saveUpi}
        disabled={loading}
        style={{
          backgroundColor: COLORS.primary,
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: "center",
          opacity: loading ? 0.7 : 1,
        }}
      >
        <Ionicons name="save-outline" size={18} color="#fff" />
        <Text style={{ color: "#fff", marginTop: 6, fontWeight: "600" }}>
          {loading
            ? "Saving..."
            : existingUpi
            ? "Update UPI"
            : "Save UPI"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
