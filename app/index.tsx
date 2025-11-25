import React, { useEffect, useState, useRef } from "react";
import {
  SafeAreaView,
  View,
  TextInput,
  Button,
  FlatList,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config/FirebaseConfig";

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Timestamp | Date;
}

export default function Index() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const inputRef = useRef<TextInput>(null);

  // Load Firestore todos realtime
  useEffect(() => {
    const q = query(collection(db, "todos"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: TodoItem[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ id: docSnap.id, ...docSnap.data() } as TodoItem);
        });
        setTodos(items);
      },
      (error) => console.error("onSnapshot error:", error)
    );

    return () => unsubscribe();
  }, []);

  // Add or update todo
  const handleSave = async () => {
    if (!text.trim()) return;

    try {
      if (editingId) {
        // update
        await updateDoc(doc(db, "todos", editingId), {
          text: text.trim(),
        });
        setEditingId(null);
      } else {
        // create
        await addDoc(collection(db, "todos"), {
          text: text.trim(),
          completed: false,
          createdAt: new Date(),
        });
      }

      setText("");
      inputRef.current?.blur();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to save todo");
    }
  };

  const startEdit = (item: TodoItem) => {
    setText(item.text);
    setEditingId(item.id);
  };

  const removeTodo = async (id: string) => {
    try {
      await deleteDoc(doc(db, "todos", id));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleComplete = async (item: TodoItem) => {
    try {
      await updateDoc(doc(db, "todos", item.id), {
        completed: !item.completed,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const renderItem = ({ item }: { item: TodoItem }) => (
    <View style={styles.itemRow}>
      <TouchableOpacity
        onPress={() => toggleComplete(item)}
        style={{ flex: 1 }}
      >
        <Text
          style={[
            styles.itemText,
            item.completed && styles.completedText,
          ]}
        >
          {item.text}
        </Text>
      </TouchableOpacity>

      <View style={styles.actions}>
        <Button title="Edit" onPress={() => startEdit(item)} />
        <View style={{ width: 8 }} />
        <Button
          title="Delete"
          color="#d11"
          onPress={() => removeTodo(item.id)}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Firebase + Expo Todo (TS)</Text>

      <View style={styles.inputRow}>
        <TextInput
          ref={inputRef}
          placeholder="Write a todo..."
          value={text}
          onChangeText={setText}
          style={styles.input}
          onSubmitEditing={handleSave}
        />
        <Button title={editingId ? "Save" : "Add"} onPress={handleSave} />
      </View>

      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListEmptyComponent={() => (
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            No todos yet
          </Text>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, textAlign: "center", marginBottom: 16 },
  inputRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginRight: 8,
  },
  itemRow: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    alignItems: "center",
  },
  itemText: { fontSize: 16 },
  completedText: { textDecorationLine: "line-through", color: "#999" },
  actions: { flexDirection: "row", alignItems: "center" },
});
