import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import * as ImagePicker from "expo-image-picker";
import QRCode from "react-native-qrcode-svg";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-expo";

import { API_URL } from "@/constants/api";
import { COLORS } from "@/constants/colors";

export default function PayScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { user, isLoaded } = useUser();

  const groupId = params.groupId;
  const to = params.to;
  const toName = params.toName || "User";
  const amount = Number(params.amount || 0);
  const upiId = params.upiId || null;

  const [screenshotUri, setScreenshotUri] = useState(null);
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false);

  /* ================= SAFETY CHECK ================= */
  useEffect(() => {
    if (!upiId) {
      Alert.alert(
        "UPI Not Available",
        "Receiver has not added a UPI ID yet."
      );
      router.back();
    }
  }, [upiId]);

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!upiId || !user?.id) return null;

  const upiParams = `pa=${upiId}&pn=${encodeURIComponent(toName)}&am=${amount}&cu=INR&tn=Group Settlement`;

  const open = async (url, appName) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(`${appName} not installed`);
    }
  };

  const pickScreenshot = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });
      if (!result.canceled) {
        setScreenshotUri(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const completePayment = async () => {
    if (!screenshotUri) {
      Alert.alert("Screenshot Required", "Please attach a payment screenshot first.");
      return;
    }

    try {
      setUploadingScreenshot(true);

      const formData = new FormData();
      formData.append("groupId", String(groupId));
      formData.append("from", String(user.id));
      formData.append("to", String(to));
      formData.append("amount", String(amount));
      formData.append("screenshot", {
        uri: screenshotUri,
        type: "image/jpeg",
        name: `payment_${Date.now()}.jpg`,
      });

      const response = await fetch(
        `${API_URL}/settlement/upload-screenshot`,
        {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        }
      );

      const responseText = await response.text();
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseErr) {
        const preview = responseText?.slice(0, 100) || "(empty)";
        console.error("Response was not JSON:", preview);
        if (responseText?.includes("<") || responseText?.includes("html")) {
          throw new Error("Server returned HTML instead of JSON. Is the API URL correct? Check mobile/constants/api.js");
        }
        throw new Error("Server returned invalid response. Ensure backend is running and API URL is correct.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to upload screenshot");
      }

      Alert.alert("Success", "Payment completed! It will show in Settle Up and group notifications.");
      setTimeout(() => router.replace(`/groups/${groupId}/settle`), 1500);
    } catch (err) {
      console.error("Screenshot upload error:", err);
      Alert.alert("Failed", err?.message || "Failed to complete payment");
    } finally {
      setUploadingScreenshot(false);
    }
  };

  const btn = (bg) => ({
    backgroundColor: bg,
    paddingVertical: 14,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
    marginBottom: 10,
  });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* HEADER */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingVertical: 16,
          paddingTop: 20,
          backgroundColor: COLORS.card,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        }}
      >
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="arrow-back" size={26} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: "700", marginLeft: 12, color: COLORS.text }}>
          Pay
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: 20,
            paddingBottom: 40,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* PAYEE CARD */}
          <View
            style={{
              backgroundColor: COLORS.card,
              borderRadius: 20,
              padding: 24,
              alignItems: "center",
              marginBottom: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <Text style={{ fontSize: 13, color: COLORS.textLight, marginBottom: 4 }}>
              Pay to
            </Text>
            <Text style={{ fontSize: 18, fontWeight: "600", color: COLORS.text, marginBottom: 4 }}>
              {toName}
            </Text>
            <Text style={{ fontSize: 36, fontWeight: "bold", color: COLORS.expense }}>
              ₹{Math.round(amount)}
            </Text>
          </View>

          {/* QR CODE */}
          <View
            style={{
              backgroundColor: "#fff",
              padding: 20,
              borderRadius: 20,
              alignItems: "center",
              marginBottom: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <QRCode value={`upi://pay?${upiParams}`} size={180} />
            <Text style={{ fontSize: 12, color: COLORS.textLight, marginTop: 12 }}>
              Scan to pay
            </Text>
          </View>

          {/* UPI APP BUTTONS */}
          <Text style={{ fontSize: 14, fontWeight: "600", color: COLORS.text, marginBottom: 12 }}>
            Or pay with
          </Text>

          <TouchableOpacity onPress={() => open(`tez://upi/pay?${upiParams}`, "Google Pay")} style={btn("#4285F4")}>
            <Text style={{ color: "#fff", fontWeight: "600" }}>Google Pay</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => open(`phonepe://pay?${upiParams}`, "PhonePe")} style={btn("#5F259F")}>
            <Text style={{ color: "#fff", fontWeight: "600" }}>PhonePe</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => open(`paytmmp://pay?${upiParams}`, "Paytm")} style={btn("#002970")}>
            <Text style={{ color: "#fff", fontWeight: "600" }}>Paytm</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => open(`upi://pay?${upiParams}`, "UPI App")} style={btn(COLORS.primary)}>
            <Text style={{ color: "#fff", fontWeight: "600" }}>Any UPI App</Text>
          </TouchableOpacity>

          {/* ATTACH SCREENSHOT */}
          <View
            style={{
              marginTop: 24,
              paddingTop: 24,
              borderTopWidth: 1,
              borderTopColor: COLORS.border,
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: "600", color: COLORS.text, marginBottom: 12 }}>
              After paying, attach screenshot
            </Text>

            <TouchableOpacity
              onPress={pickScreenshot}
              disabled={uploadingScreenshot}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 14,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: COLORS.primary,
                borderStyle: "dashed",
                marginBottom: 12,
              }}
            >
              <Ionicons name="image-outline" size={22} color={COLORS.primary} />
              <Text style={{ color: COLORS.primary, fontWeight: "600", marginLeft: 8, fontSize: 15 }}>
                {screenshotUri ? "Change Screenshot" : "Attach Screenshot"}
              </Text>
            </TouchableOpacity>

            {screenshotUri && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#E8F5E9",
                  padding: 12,
                  borderRadius: 12,
                  marginBottom: 16,
                }}
              >
                <Ionicons name="checkmark-circle" size={24} color="#2E7D32" />
                <Text style={{ color: "#2E7D32", fontWeight: "600", marginLeft: 8 }}>
                  Screenshot attached
                </Text>
              </View>
            )}

            {/* PAYMENT COMPLETED - only enabled when screenshot is attached */}
            <TouchableOpacity
              onPress={completePayment}
              disabled={!screenshotUri || uploadingScreenshot}
              style={{
                paddingVertical: 16,
                borderRadius: 14,
                alignItems: "center",
                backgroundColor: screenshotUri ? COLORS.primary : "#B0BEC5",
              }}
            >
              {uploadingScreenshot ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text
                  style={{
                    color: "#fff",
                    fontWeight: "700",
                    fontSize: 16,
                  }}
                >
                  Payment Completed
                </Text>
              )}
            </TouchableOpacity>

            {!screenshotUri && (
              <Text style={{ fontSize: 12, color: COLORS.textLight, textAlign: "center", marginTop: 10 }}>
                Attach a screenshot of your payment to enable this button
              </Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
