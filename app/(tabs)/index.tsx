import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  addTask,
  deleteTask,
  filterTasks,
  loadTasks,
  saveTasks,
  toggleTask,
  type Filter,
  type Task,
} from "@/services/tasks";

const FILTERS: Filter[] = ["all", "active", "completed"];

export default function HomeScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [canPersist, setCanPersist] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const saved = await loadTasks();
        setTasks(saved);
        setCanPersist(true);
      } catch {
        setError("Failed to load saved tasks.");
        setCanPersist(false);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  useEffect(() => {
    if (loading || !canPersist) {
      return;
    }

    const persist = async () => {
      try {
        await saveTasks(tasks);
      } catch {
        setError("Failed to save tasks.");
      }
    };

    persist();
  }, [tasks, loading, canPersist]);

  const filteredTasks = useMemo(() => filterTasks(tasks, filter), [tasks, filter]);

  const handleAdd = () => {
    const title = text.trim();
    if (!title) {
      setError("Task cannot be empty.");
      return;
    }

    setTasks((prev) => addTask(prev, title));
    setText("");
    setError("");
  };

  const getEmptyText = () => {
    if (tasks.length === 0) return "No tasks yet. Add your first task.";
    if (filter === "active") return "No active tasks.";
    if (filter === "completed") return "No completed tasks.";
    return "No tasks.";
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Task Tracker</Text>

        <View style={styles.inputRow}>
          <TextInput
            placeholder="Add a task"
            value={text}
            onChangeText={(value) => {
              setText(value);
              if (error) setError("");
            }}
            onSubmitEditing={handleAdd}
            returnKeyType="done"
            style={styles.input}
          />
          <Pressable style={styles.addButton} onPress={handleAdd}>
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </View>

        {!!error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.filterRow}>
          {FILTERS.map((item) => {
            const active = item === filter;
            return (
              <Pressable
                key={item}
                style={[styles.filterButton, active && styles.filterButtonActive]}
                onPress={() => setFilter(item)}>
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {item[0].toUpperCase() + item.slice(1)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator />
            <Text style={styles.muted}>Loading tasks...</Text>
          </View>
        ) : filteredTasks.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.muted}>{getEmptyText()}</Text>
          </View>
        ) : (
          <FlatList
            data={filteredTasks}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.taskRow}>
                <Pressable
                  style={styles.taskMain}
                  onPress={() => setTasks((prev) => toggleTask(prev, item.id))}>
                  <View style={[styles.box, item.completed && styles.boxDone]} />
                  <Text style={[styles.taskText, item.completed && styles.taskTextDone]}>
                    {item.title}
                  </Text>
                </Pressable>
                <Pressable onPress={() => setTasks((prev) => deleteTask(prev, item.id))}>
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f8fafc" },
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 30, fontWeight: "700", color: "#0f172a", marginBottom: 16 },
  inputRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: "#0f172a",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addButtonText: { color: "#ffffff", fontWeight: "600" },
  error: { color: "#b91c1c", marginTop: 8 },
  filterRow: { flexDirection: "row", gap: 8, marginTop: 14, marginBottom: 10 },
  filterButton: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 999,
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterButtonActive: { backgroundColor: "#0f172a", borderColor: "#0f172a" },
  filterText: { color: "#0f172a", fontWeight: "500" },
  filterTextActive: { color: "#ffffff" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: 24 },
  muted: { color: "#475569", textAlign: "center" },
  list: { gap: 8, paddingBottom: 14 },
  taskRow: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  taskMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  box: { width: 18, height: 18, borderWidth: 2, borderRadius: 5, borderColor: "#94a3b8" },
  boxDone: { backgroundColor: "#0f172a", borderColor: "#0f172a" },
  taskText: { flex: 1, color: "#0f172a", fontSize: 16 },
  taskTextDone: { color: "#64748b", textDecorationLine: "line-through" },
  deleteText: { color: "#b91c1c", fontWeight: "600" },
});
