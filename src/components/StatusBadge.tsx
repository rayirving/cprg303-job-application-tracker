import { StyleSheet, Text, View } from "react-native";
import { Status, STATUS_COLORS } from "../constants/statuses";

export function StatusBadge({ status }: { status: Status }) {
  return (
    <View style={[styles.badge, { backgroundColor: STATUS_COLORS[status] }]}>
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 12, paddingVertical: 3, paddingHorizontal: 10, alignSelf: "flex-start" },
  text: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
});