import { Stack } from "expo-router";
import { Redirect } from "expo-router";
import { useAuth } from "@clerk/clerk-expo";

export default function RootLayout() {
  const { isLoaded, isSignedIn } = useAuth();

  // ⏳ Wait for Clerk
  if (!isLoaded) return null;

  // 🔐 Not signed in → go to auth
  if (!isSignedIn) {
    return <Redirect href="/sign-in" />;
  }

  // ✅ Signed in → allow root stack
  return <Stack screenOptions={{ headerShown: false }} />;
}
