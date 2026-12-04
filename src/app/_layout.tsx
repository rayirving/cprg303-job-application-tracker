import { Stack } from "expo-router";
import { ApplicationsProvider } from "../context/ApplicationsContext";

export default function RootLayout() {
  return (
    <ApplicationsProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Job Applications" }} />
        <Stack.Screen name="form" options={{ title: "Application" }} />
      </Stack>
    </ApplicationsProvider>
  );
}