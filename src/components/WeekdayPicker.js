import { Pressable, Text, View } from "react-native";
import { colors } from "../styles/expenseTrackerStyles";

const weekdays = [
  { label: "Sunday", shortLabel: "Sun", value: 0 },
  { label: "Monday", shortLabel: "Mon", value: 1 },
  { label: "Tuesday", shortLabel: "Tue", value: 2 },
  { label: "Wednesday", shortLabel: "Wed", value: 3 },
  { label: "Thursday", shortLabel: "Thu", value: 4 },
  { label: "Friday", shortLabel: "Fri", value: 5 },
  { label: "Saturday", shortLabel: "Sat", value: 6 },
];

export function WeekdayPicker({ value, onChange }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {weekdays.map((day) => {
        const selected = day.value === value;
        return (
          <Pressable
            key={day.value}
            onPress={() => onChange(day.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={day.label}
            style={{
              width: "23%",
              minHeight: 42,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 10,
              borderWidth: 1,
              borderColor: selected ? colors.navy : colors.border,
              backgroundColor: selected ? colors.navy : colors.white,
            }}
          >
            <Text
              style={{
                color: selected ? colors.white : colors.ink,
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              {day.shortLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
