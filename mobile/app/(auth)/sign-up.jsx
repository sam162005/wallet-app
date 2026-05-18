import { useState, useEffect } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useSignUp } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import { Image } from "expo-image";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

export default function SignUpScreen() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");

  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  /* ---------------- SIGN UP ---------------- */
  const onSignUpPress = async () => {
    if (!isLoaded) return;

    try {
      await signUp.create({
        emailAddress,
        password,
      });

      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });

      setPendingVerification(true);
    } catch (err) {
      if (err.errors?.[0]?.code === "form_identifier_exists") {
        setError("That email address is already in use. Please try another.");
      } else {
        setError("An error occurred. Please try again.");
      }
      console.log(err);
    }
  };

  /* ---------------- VERIFY OTP ---------------- */
  const onVerifyPress = async (otp) => {
    if (!isLoaded || verifying) return;

    try {
      setVerifying(true);

      const attempt = await signUp.attemptEmailAddressVerification({
        code: otp,
      });

      if (attempt.status === "complete") {
        await setActive({ session: attempt.createdSessionId });
        router.replace("/");
      } else {
        setError("Verification incomplete. Please try again.");
      }
    } catch (err) {
      setError("Invalid or expired verification code");
      console.error(err);
    } finally {
      setVerifying(false);
    }
  };

  /* 🔥 AUTO VERIFY WHEN 6 DIGITS ENTERED */
  useEffect(() => {
    if (code.length === 6) {
      onVerifyPress(code);
    }
  }, [code]);

  /* ---------------- OTP SCREEN ---------------- */
  if (pendingVerification) {
    return (
      <View style={styles.verificationContainer}>
        <View style={styles.verificationIconContainer}>
          <Ionicons name="mail-outline" size={64} color={COLORS.primary} />
        </View>

        <Text style={styles.verificationTitle}>Verify your email</Text>
        <Text style={styles.verificationSubtitle}>
          We've sent a verification code to{"\n"}
          <Text style={styles.emailHighlight}>{emailAddress}</Text>
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={22} color={COLORS.expense} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.codeInputContainer}>
          <TextInput
            style={styles.verificationInput}
            value={code}
            placeholder="000000"
            placeholderTextColor="#D1D5DB"
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={setCode}
            autoFocus
          />
        </View>

        {/* LOADING INDICATOR */}
        {verifying && (
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
            style={{ marginTop: 16 }}
          />
        )}

        {/* FALLBACK BUTTON */}
        <TouchableOpacity
          onPress={() => onVerifyPress(code)}
          style={[styles.button, { marginTop: 20 }]}
          disabled={verifying || code.length < 6}
        >
          <Text style={styles.buttonText}>
            {verifying ? "Verifying..." : "Verify Email"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resendButton}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          <Text style={styles.resendLink}>Resend</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ---------------- SIGN UP SCREEN ---------------- */
  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: COLORS.background }}
      contentContainerStyle={{ flexGrow: 1 }}
      enableOnAndroid
    >
      <View style={styles.container}>
        <Image
          source={require("../../assets/images/revenue-i2.png")}
          style={styles.illustration}
        />

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Start tracking your expenses today
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={22} color={COLORS.expense} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            value={emailAddress}
            placeholder="Enter email"
            placeholderTextColor="#9CA3AF"
            onChangeText={setEmailAddress}
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.input}
            value={password}
            placeholder="Enter password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            onChangeText={setPassword}
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={onSignUpPress}>
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>

        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.linkText}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    justifyContent: "center",
  },
  illustration: {
    alignSelf: "center",
    marginBottom: -30,
    marginTop: -180,
    height: 310,
    width: 300,
    resizeMode: "contain",
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 32,
    fontWeight: "400",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    marginBottom: 14,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    padding: 18,
    fontSize: 16,
    color: COLORS.text,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  footerText: {
    color: "#6B7280",
    fontSize: 15,
  },
  linkText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "700",
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.expense,
    marginBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: COLORS.expense,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  errorText: {
    color: "#991B1B",
    marginLeft: 10,
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  closeButton: {
    padding: 4,
  },
  // Verification Screen Styles
  verificationContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  verificationIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  verificationTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 12,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  verificationSubtitle: {
    fontSize: 15,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 22,
  },
  emailHighlight: {
    color: COLORS.text,
    fontWeight: "600",
  },
  codeInputContainer: {
    width: "100%",
    marginBottom: 8,
  },
  verificationInput: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    fontSize: 28,
    color: COLORS.text,
    width: "100%",
    textAlign: "center",
    letterSpacing: 12,
    fontWeight: "700",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  resendButton: {
    flexDirection: "row",
    marginTop: 16,
    padding: 8,
  },
  resendText: {
    color: "#6B7280",
    fontSize: 15,
  },
  resendLink: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "700",
  },
});