import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { Header } from "../components/Header";
import { WeekdayPicker } from "../components/WeekdayPicker";
import {
    colors,
    expenseTrackerStyles as styles,
} from "../styles/expenseTrackerStyles";

export function SetupScreen({ onComplete }) {
  const [weeklyInput, setWeeklyInput] = useState("");
  const [monthlyInput, setMonthlyInput] = useState("");
  const [weekStartsOn, setWeekStartsOn] = useState(1);

  const submitSetup = () => {
    const weeklyBudget = Number(weeklyInput);
    const monthlyBudget = Number(monthlyInput);
    if (
      !weeklyInput.trim() ||
      !monthlyInput.trim() ||
      !Number.isFinite(weeklyBudget) ||
      weeklyBudget <= 0 ||
      !Number.isFinite(monthlyBudget) ||
      monthlyBudget <= 0
    ) {
      Alert.alert(
        "Enter your budgets",
        "Both budgets must be greater than zero.",
      );
      return;
    }
    onComplete(weeklyBudget, monthlyBudget, weekStartsOn);
  };

  return (
    <>
      <Header eyebrow="FIRST-TIME SETUP" title="Plan your spending" />
      <Text style={styles.helperText}>
        Set your spending limits and choose the first day of your week.
      </Text>
      <View style={styles.card}>
        <Text style={styles.inputLabel}>WEEKLY BUDGET</Text>
        <View style={styles.amountBox}>
          <Text style={styles.currency}>₱</Text>
          <TextInput
            value={weeklyInput}
            onChangeText={setWeeklyInput}
            keyboardType="decimal-pad"
            placeholder="0.00"
            style={styles.budgetInput}
            accessibilityLabel="Weekly budget"
          />
        </View>
        <Text style={styles.inputLabel}>MONTHLY BUDGET</Text>
        <View style={styles.amountBox}>
          <Text style={styles.currency}>₱</Text>
          <TextInput
            value={monthlyInput}
            onChangeText={setMonthlyInput}
            keyboardType="decimal-pad"
            placeholder="0.00"
            style={styles.budgetInput}
            accessibilityLabel="Monthly budget"
          />
        </View>
        <Text style={styles.inputLabel}>WEEK STARTS ON</Text>
        <WeekdayPicker value={weekStartsOn} onChange={setWeekStartsOn} />
        <Pressable
          style={[styles.primaryButton, { marginTop: 22 }]}
          onPress={submitSetup}
          accessibilityRole="button"
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={21}
            color={colors.white}
          />
          <Text style={styles.primaryButtonText}>Start tracking</Text>
        </Pressable>
      </View>
    </>
  );
}
