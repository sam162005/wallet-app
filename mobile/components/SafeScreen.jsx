import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../constants/colors";

const SafeScreen = ({ children }) => {
  return (
    <>
      <StatusBar style="dark" />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.background,
        }}
        edges={["top", "left", "right"]}
      >
        {children}
      </SafeAreaView>
    </>
  );
};

export default SafeScreen;
