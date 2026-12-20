import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Header } from "../components/Header";
import {
    colors,
    expenseTrackerStyles as styles,
} from "../styles/expenseTrackerStyles";
import { formatAmount as money } from "../utils/currency";

function formatPeriod(report) {
  const start = new Date(`${report.startDate}T00:00:00`);
  if (report.type === "month") {
    return start.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
  }
  const end = new Date(`${report.endDate}T00:00:00`);
  const options = { month: "short", day: "numeric" };
  return `${start.toLocaleDateString(undefined, options)} – ${end.toLocaleDateString(undefined, { ...options, year: "numeric" })}`;
}

export function ReportsScreen({ reports }) {
  const [period, setPeriod] = useState("week");
  const visibleReports = reports
    .filter((report) => report.type === period)
    .sort((first, second) => second.startDate.localeCompare(first.startDate));

  return (
    <>
      <Header eyebrow="COMPLETED PERIODS" title="Reports" />
      <View
        style={{
          flexDirection: "row",
          padding: 4,
          borderRadius: 12,
          backgroundColor: colors.border,
          marginBottom: 18,
        }}
      >
        {[
          { key: "week", label: "Weekly" },
          { key: "month", label: "Monthly" },
        ].map((option) => {
          const selected = period === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => setPeriod(option.key)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={{
                flex: 1,
                minHeight: 40,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 9,
                backgroundColor: selected ? colors.white : "transparent",
              }}
            >
              <Text
                style={{ color: colors.ink, fontWeight: "700", fontSize: 13 }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {visibleReports.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>No completed reports yet</Text>
          <Text style={styles.helperText}>
            Your {period === "week" ? "weekly" : "monthly"} report will appear
            here when the period ends.
          </Text>
        </View>
      ) : (
        visibleReports.map((report) => (
          <View key={report.id} style={styles.card}>
            <Text style={styles.sectionTitle}>{formatPeriod(report)}</Text>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownName}>Spent</Text>
              <Text style={styles.breakdownValue}>{money(report.spent)}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownName}>Budget</Text>
              <Text style={styles.breakdownValue}>{money(report.budget)}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownName}>
                {report.overspent > 0 ? "Over budget" : "Saved"}
              </Text>
              <Text
                style={[
                  styles.breakdownValue,
                  {
                    color: report.overspent > 0 ? colors.warning : colors.green,
                  },
                ]}
              >
                {money(report.overspent > 0 ? report.overspent : report.saved)}
              </Text>
            </View>
          </View>
        ))
      )}
    </>
  );
}
