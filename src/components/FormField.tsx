import { Control, Controller, FieldError } from "react-hook-form";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { ApplicationFormValues } from "../schemas/applicationSchema";

type TextFieldName = Exclude<keyof ApplicationFormValues, "status">;

type Props = {
  control: Control<ApplicationFormValues>;
  name: TextFieldName;
  label: string;
  error?: FieldError;
} & Pick<TextInputProps, "placeholder" | "keyboardType" | "multiline" | "autoCapitalize">;

export function FormField({ control, name, label, error, ...inputProps }: Props) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <TextInput
            style={[styles.input, inputProps.multiline && styles.multiline, error && styles.inputError]}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            accessibilityLabel={label}
            placeholderTextColor="#9CA3AF"
            {...inputProps}
          />
        )}
      />
      {error && <Text style={styles.errorText}>{error.message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
  },
  multiline: { minHeight: 100, textAlignVertical: "top" },
  inputError: { borderColor: "#DC2626", borderWidth: 2, backgroundColor: "#FEF2F2" },
  errorText: { color: "#DC2626", fontSize: 13, marginTop: 4 },
});