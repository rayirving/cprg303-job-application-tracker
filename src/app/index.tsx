import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBadge } from "../components/StatusBadge";
import { Status, STATUSES, STATUS_COLORS } from "../constants/statuses";
import { useApplications } from "../context/ApplicationsContext";

type Filter = "All" | Status;
const FILTERS: Filter[] = ["All", ...STATUSES];

export default function ListScreen() {
  const { applications, isLoading } = useApplications();
  const [filter, setFilter] = useState<Filter>("All");

  const sorted = useMemo(
    () =>
      [...applications].sort(
        (a, b) => b.dateApplied.localeCompare(a.dateApplied) || b.id.localeCompare(a.id)
      ),
    [applications]
  );

  const visible = filter === "All" ? sorted : sorted.filter((app) => app.status === filter);

  const counts = STATUSES.map((s) => ({
    status: s,
    count: applications.filter((app) => app.status === s).length,
  }));

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const emptyMessage =
    applications.length === 0
      ? "No applications yet. Tap \"Add application\" to record your first one."
      : `No applications with status ${filter}. Try another filter.`;

  return (
    <View style={styles.screen}>
      {/* Summary */}
      <View style={styles.summary}>
        <Text style={styles.total}>Total: {applications.length}</Text>
        <View style={styles.countRow}>
          {counts.map(({ status, count }) => (
            <View key={status} style={styles.countBox}>
              <Text style={[styles.countNumber, { color: STATUS_COLORS[status] }]}>{count}</Text>
              <Text style={styles.countLabel}>{status}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const selected = filter === f;
          const color = f === "All" ? "#111827" : STATUS_COLORS[f];
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterButton, { borderColor: color }, selected && { backgroundColor: color }]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.filterText, { color: selected ? "#FFFFFF" : color }]}>{f}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* List */}
      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={visible.length === 0 ? styles.center : styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>{emptyMessage}</Text>}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.card, { borderLeftColor: STATUS_COLORS[item.status] }]}
            onPress={() => router.push({ pathname: "/form", params: { id: item.id } })}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.company}>{item.company}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.jobTitle}>{item.jobTitle}</Text>
            <Text style={styles.date}>Applied {item.dateApplied}</Text>
          </Pressable>
        )}
      />

      <Pressable style={styles.addButton} onPress={() => router.push("/form")}>
        <Text style={styles.addText}>+ Add application</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F9FAFB", padding: 16 },
  center: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  summary: { backgroundColor: "#FFFFFF", borderRadius: 10, padding: 12, marginBottom: 12 },
  total: { fontSize: 16, fontWeight: "700", marginBottom: 8, color: "#111827" },
  countRow: { flexDirection: "row", justifyContent: "space-between" },
  countBox: { alignItems: "center", flex: 1 },
  countNumber: { fontSize: 20, fontWeight: "700" },
  countLabel: { fontSize: 12, color: "#6B7280" },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 },
  filterButton: { borderWidth: 2, borderRadius: 16, paddingVertical: 4, paddingHorizontal: 10 },
  filterText: { fontSize: 13, fontWeight: "600" },
  listContent: { paddingBottom: 80 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 5,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  company: { fontSize: 17, fontWeight: "700", color: "#111827", flexShrink: 1, marginRight: 8 },
  jobTitle: { fontSize: 15, color: "#374151" },
  date: { fontSize: 13, color: "#6B7280", marginTop: 4 },
  emptyText: { fontSize: 15, color: "#6B7280", textAlign: "center" },
  addButton: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: "#111827",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
  },
  addText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});