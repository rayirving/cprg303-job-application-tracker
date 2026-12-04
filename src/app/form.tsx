import { zodResolver } from "@hookform/resolvers/zod";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import {
  Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View,
} from "react-native";
import { FormField } from "../components/FormField";
import { STATUSES, STATUS_COLORS } from "../constants/statuses";
import { useApplications } from "../context/ApplicationsContext";
import { applicationSchema, ApplicationFormValues, EMPTY_FORM } from "../schemas/applicationSchema";

export default function FormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { getApplication, addApplication, updateApplication, removeApplication } = useApplications();
  const existing = id ? getApplication(id) : undefined;

  const { control, handleSubmit, watch, formState: { errors } } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: existing ?? EMPTY_FORM,
    mode: "onTouched",
  });

  const status = watch("status");
  const interviewDate = watch("interviewDate");
  const offerAmount = watch("offerAmount");

  // Show status-specific fields for their status, or if they still hold a value
  // (so a leftover value and its error are never hidden from the user)
  const showInterview = status === "Interview" || interviewDate !== "";
  const showOffer = status === "Offer" || offerAmount !== "";

  const submit = handleSubmit(onSubmit);

  function onSubmit(values: ApplicationFormValues) {
    if (existing) {
      updateApplication(existing.id, values);
    } else {
      addApplication(values);
    }
    router.back();
  }

  function confirmDelete() {
    if (!existing) return;
    Alert.alert("Delete application?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          removeApplication(existing.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <Stack.Screen options={{ title: existing ? "Edit Application" : "New Application" }} />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <FormField control={control} name="company" label="Company *" placeholder="e.g. Shopify" error={errors.company} />
        <FormField control={control} name="jobTitle" label="Job title *" placeholder="e.g. Junior Developer" error={errors.jobTitle} />
        <FormField control={control} name="location" label="Location *" placeholder="City, or Remote" error={errors.location} />
        <FormField control={control} name="dateApplied" label="Date applied *" placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" error={errors.dateApplied} />

        <Text style={styles.label}>Status *</Text>
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <View style={styles.statusRow}>
              {STATUSES.map((s) => {
                const selected = field.value === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => field.onChange(s)}
                    style={[
                      styles.statusOption,
                      { borderColor: STATUS_COLORS[s] },
                      selected && { backgroundColor: STATUS_COLORS[s] },
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.statusText, { color: selected ? "#FFFFFF" : STATUS_COLORS[s] }]}>{s}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        />
        {errors.status && <Text style={styles.errorText}>{errors.status.message}</Text>}

        {showInterview && (
          <FormField control={control} name="interviewDate" label="Interview date" placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" error={errors.interviewDate} />
        )}
        {showOffer && (
          <FormField control={control} name="offerAmount" label="Offer amount" placeholder="e.g. 65000" keyboardType="number-pad" error={errors.offerAmount} />
        )}

        <FormField control={control} name="salaryMin" label="Salary minimum" placeholder="e.g. 55000" keyboardType="number-pad" error={errors.salaryMin} />
        <FormField control={control} name="salaryMax" label="Salary maximum" placeholder="e.g. 70000" keyboardType="number-pad" error={errors.salaryMax} />
        <FormField control={control} name="contactEmail" label="Contact email" placeholder="name@company.com" keyboardType="email-address" autoCapitalize="none" error={errors.contactEmail} />
        <FormField control={control} name="notes" label="Notes" placeholder="Anything worth remembering" multiline error={errors.notes} />

        <Pressable style={styles.saveButton} onPress={() => submit()}>
          <Text style={styles.saveText}>{existing ? "Save changes" : "Add application"}</Text>
        </Pressable>

        {existing && (
          <Pressable style={styles.deleteButton} onPress={confirmDelete}>
            <Text style={styles.deleteText}>Delete application</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48, backgroundColor: "#F9FAFB" },
  label: { fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 6 },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  statusOption: { borderWidth: 2, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
  statusText: { fontWeight: "600" },
  errorText: { color: "#DC2626", fontSize: 13, marginTop: -8, marginBottom: 10 },
  saveButton: { backgroundColor: "#111827", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 8 },
  saveText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  deleteButton: { borderWidth: 1, borderColor: "#DC2626", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 12 },
  deleteText: { color: "#DC2626", fontSize: 16, fontWeight: "600" },
});