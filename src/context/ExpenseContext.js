import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    addDays,
    getLocalDate,
    getStartOfMonth,
    getStartOfWeek,
} from "../utils/dates";

// This key is used only to name the app's saved data in device storage.
const storageKey = "centsible.expenseTracker.v1";
// The app allows up to six quick-add shortcuts.
const maxQuickAdds = 6;

// These shortcuts are used the first time the app starts.
const defaultQuickAdds = [
  { id: "coffee", label: "Coffee", amount: "7" },
  { id: "lunch", label: "Lunch", amount: "40" },
  { id: "ride2school", label: "Tricycle Fare", amount: "15" },
];

// These values are used when no saved data exists.
const defaultData = {
  expenses: [],
  weeklyBudget: null,
  monthlyBudget: null,
  weekStartsOn: 1,
  setupComplete: false,
  setupDate: null,
  reports: [],
  quickAdds: defaultQuickAdds,
};

// Sharing data through React context lets every screen read and update it.
const ExpenseContext = createContext(null);

// Check that a saved expense has all fields in the correct format.
function isExpense(expense) {
  return (
    expense &&
    typeof expense.id === "string" &&
    Number.isFinite(expense.amount) &&
    expense.amount > 0 &&
    typeof expense.description === "string" &&
    typeof expense.category === "string" &&
    typeof expense.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(expense.date)
  );
}

// Convert saved JSON text into a safe app data object.
function readStoredData(value) {
  const parsed = JSON.parse(value);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Saved app data has an unexpected format.");
  }
  if (!Array.isArray(parsed.expenses) || !parsed.expenses.every(isExpense)) {
    throw new Error("Saved expenses are invalid.");
  }

  const quickAdds = Array.isArray(parsed.quickAdds)
    ? parsed.quickAdds.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.label === "string" &&
          typeof item.amount === "string",
      )
    : defaultQuickAdds;
  const setupComplete =
    typeof parsed.setupComplete === "boolean"
      ? parsed.setupComplete
      : Number.isFinite(parsed.weeklyBudget) &&
        Number.isFinite(parsed.monthlyBudget);

  return {
    expenses: parsed.expenses,
    weeklyBudget:
      Number.isFinite(parsed.weeklyBudget) && parsed.weeklyBudget >= 0
        ? parsed.weeklyBudget
        : defaultData.weeklyBudget,
    monthlyBudget:
      Number.isFinite(parsed.monthlyBudget) && parsed.monthlyBudget >= 0
        ? parsed.monthlyBudget
        : defaultData.monthlyBudget,
    weekStartsOn:
      Number.isInteger(parsed.weekStartsOn) &&
      parsed.weekStartsOn >= 0 &&
      parsed.weekStartsOn <= 6
        ? parsed.weekStartsOn
        : 1,
    setupComplete,
    setupDate:
      typeof parsed.setupDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsed.setupDate)
        ? parsed.setupDate
        : setupComplete
          ? getLocalDate()
          : null,
    reports: Array.isArray(parsed.reports)
      ? parsed.reports.filter(
          (report) =>
            report &&
            typeof report.id === "string" &&
            (report.type === "week" || report.type === "month") &&
            typeof report.startDate === "string" &&
            typeof report.endDate === "string" &&
            Number.isFinite(report.spent) &&
            Number.isFinite(report.budget),
        )
      : [],
    quickAdds: quickAdds.slice(0, maxQuickAdds),
  };
}

export function ExpenseProvider({ children }) {
  // Keep the current app data and storage status together in one provider.
  const [data, setData] = useState(defaultData);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [storageError, setStorageError] = useState("");
  const storageQueue = useRef(Promise.resolve());

  // Reload saved data when the user asks to try again after a storage error.
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setIsReady(false);
    setLoadError("");
    try {
      const savedData = await AsyncStorage.getItem(storageKey);
      setData(savedData === null ? defaultData : readStoredData(savedData));
      setIsReady(true);
    } catch (error) {
      setLoadError(
        `Could not load saved data: ${error.message || "Storage is unavailable."}`,
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    AsyncStorage.getItem(storageKey)
      .then((savedData) => {
        if (!isActive) return;
        setData(savedData === null ? defaultData : readStoredData(savedData));
        setIsReady(true);
      })
      .catch((error) => {
        if (isActive) {
          setLoadError(
            `Could not load saved data: ${error.message || "Storage is unavailable."}`,
          );
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;

    const savedData = JSON.stringify(data);
    storageQueue.current = storageQueue.current
      .then(() => AsyncStorage.setItem(storageKey, savedData))
      .then(() => setStorageError(""))
      .catch((error) => {
        setStorageError(
          `Changes could not be saved: ${error.message || "Storage is unavailable."}`,
        );
      });
  }, [data, isReady]);

  const addExpense = useCallback((expense) => {
    setData((current) => ({
      ...current,
      expenses: [expense, ...current.expenses],
    }));
  }, []);

  const deleteExpense = useCallback((id) => {
    setData((current) => ({
      ...current,
      expenses: current.expenses.filter((expense) => expense.id !== id),
    }));
  }, []);

  const saveBudgets = useCallback((weeklyBudget, monthlyBudget) => {
    setData((current) => ({ ...current, weeklyBudget, monthlyBudget }));
  }, []);

  const completeSetup = useCallback(
    (weeklyBudget, monthlyBudget, weekStartsOn) => {
      setData((current) => ({
        ...current,
        weeklyBudget,
        monthlyBudget,
        weekStartsOn,
        setupComplete: true,
        setupDate: getLocalDate(),
      }));
    },
    [],
  );

  const archiveClosedPeriods = useCallback((today = getLocalDate()) => {
    setData((current) => {
      if (!current.setupComplete || !current.setupDate) return current;

      const reports = [...current.reports];
      const reportIds = new Set(reports.map((report) => report.id));
      const addReport = (type, startDate, endDate) => {
        const id = `${type}:${startDate}`;
        if (reportIds.has(id)) return;

        const trackedStart =
          startDate < current.setupDate ? current.setupDate : startDate;
        const spent = current.expenses
          .filter(
            (expense) =>
              expense.date >= trackedStart && expense.date <= endDate,
          )
          .reduce((sum, expense) => sum + expense.amount, 0);
        const budget =
          type === "week" ? current.weeklyBudget : current.monthlyBudget;

        reports.push({
          id,
          type,
          startDate,
          endDate,
          spent,
          budget: budget ?? 0,
          saved: Math.max((budget ?? 0) - spent, 0),
          overspent: Math.max(spent - (budget ?? 0), 0),
        });
        reportIds.add(id);
      };

      const currentWeekStart = getStartOfWeek(
        new Date(`${today}T00:00:00`),
        current.weekStartsOn,
      );
      let weekStart = getStartOfWeek(
        new Date(`${current.setupDate}T00:00:00`),
        current.weekStartsOn,
      );
      while (weekStart < currentWeekStart) {
        addReport("week", weekStart, addDays(weekStart, 6));
        weekStart = addDays(weekStart, 7);
      }

      const currentMonthStart = getStartOfMonth(new Date(`${today}T00:00:00`));
      const setupMonthStart = getStartOfMonth(
        new Date(`${current.setupDate}T00:00:00`),
      );
      const [setupYear, setupMonth] = setupMonthStart.split("-").map(Number);
      let monthCursor = new Date(setupYear, setupMonth - 1, 1);
      while (getLocalDate(monthCursor) < currentMonthStart) {
        const startDate = getLocalDate(monthCursor);
        const endDate = getLocalDate(
          new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 0),
        );
        addReport("month", startDate, endDate);
        monthCursor = new Date(
          monthCursor.getFullYear(),
          monthCursor.getMonth() + 1,
          1,
        );
      }

      return reports.length === current.reports.length
        ? current
        : { ...current, reports };
    });
  }, []);

  const updateQuickAdd = useCallback((id, field, value) => {
    setData((current) => ({
      ...current,
      quickAdds: current.quickAdds.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }));
  }, []);

  const addQuickAdd = useCallback(() => {
    setData((current) => {
      if (current.quickAdds.length >= maxQuickAdds) return current;
      return {
        ...current,
        quickAdds: [
          ...current.quickAdds,
          { id: `quick-add-${Date.now()}`, label: "", amount: "" },
        ],
      };
    });
  }, []);

  const removeQuickAdd = useCallback((id) => {
    setData((current) => ({
      ...current,
      quickAdds: current.quickAdds.filter((item) => item.id !== id),
    }));
  }, []);

  const resetStoredData = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      await storageQueue.current;
      await AsyncStorage.removeItem(storageKey);
      setData(defaultData);
      setStorageError("");
      setIsReady(true);
    } catch (error) {
      setLoadError(
        `Could not clear saved data: ${error.message || "Storage is unavailable."}`,
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      ...data,
      isLoading,
      loadError,
      storageError,
      loadData,
      resetStoredData,
      addExpense,
      deleteExpense,
      saveBudgets,
      completeSetup,
      archiveClosedPeriods,
      getBackupData: () => ({
        format: "centsible-expense-tracker-backup",
        version: 1,
        exportedAt: new Date().toISOString(),
        data,
      }),
      updateQuickAdd,
      addQuickAdd,
      removeQuickAdd,
    }),
    [
      data,
      isLoading,
      loadError,
      storageError,
      loadData,
      resetStoredData,
      addExpense,
      deleteExpense,
      saveBudgets,
      completeSetup,
      archiveClosedPeriods,
      updateQuickAdd,
      addQuickAdd,
      removeQuickAdd,
    ],
  );

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
}

export function useExpenseData() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error("useExpenseData must be used inside ExpenseProvider.");
  }
  return context;
}
