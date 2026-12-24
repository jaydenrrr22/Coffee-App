import Chip from "@/components/Chip";
import {
  getBotReply,
  isChatHidden,
  SUGGESTIONS,
  WELCOME,
} from "@/utils/chatbot";
import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ChatBot = () => {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { id: 0, from: "bot", text: WELCOME },
  ]);
  const listRef = useRef(null);

  const bottom = Math.max(insets.bottom, 12) + 12;
  const panelWidth = Math.min(360, width - 32);
  const panelHeight = Math.min(480, height * 0.6);

  const send = (text) => {
    const question = (text ?? input).trim();
    if (!question) {
      return;
    }
    const reply = getBotReply(question);
    setMessages((prev) => [
      ...prev,
      { id: prev.length, from: "user", text: question },
      { ...reply, id: prev.length + 1, from: "bot" },
    ]);
    setInput("");
  };

  const runAction = (action) => {
    setOpen(false);
    router.push(action.href);
  };

  const renderMessage = ({ item }) => {
    const isUser = item.from === "user";
    return (
      <View style={[styles.row, isUser && styles.rowUser]}>
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
          <Text style={isUser ? styles.userText : styles.botText}>
            {item.text}
          </Text>
          {item.action && (
            <TouchableOpacity
              style={styles.action}
              onPress={() => runAction(item.action)}
            >
              <Text style={styles.actionText}>{item.action.label} →</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (isChatHidden(pathname)) {
    return null;
  }

  return (
    <KeyboardAvoidingView
      style={styles.overlay}
      pointerEvents="box-none"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.overlayInner} pointerEvents="box-none">
        {open && (
          <View
            style={[
              styles.panel,
              { width: panelWidth, height: panelHeight, marginBottom: 12 },
            ]}
          >
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Ask Bluenolia</Text>
              <TouchableOpacity
                onPress={() => setOpen(false)}
                accessibilityLabel="Close chat"
                hitSlop={8}
              >
                <Ionicons name="close" size={22} color="#fff" />
              </TouchableOpacity>
            </View>

            <FlatList
              ref={listRef}
              style={styles.messages}
              contentContainerStyle={styles.messagesContent}
              data={messages}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderMessage}
              onContentSizeChange={() =>
                listRef.current?.scrollToEnd({ animated: true })
              }
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.suggestions}
              contentContainerStyle={styles.suggestionsContent}
              keyboardShouldPersistTaps="handled"
            >
              {SUGGESTIONS.map((suggestion) => (
                <Chip
                  key={suggestion}
                  label={suggestion}
                  onPress={() => send(suggestion)}
                />
              ))}
            </ScrollView>

            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Ask about the app or coffee"
                placeholderTextColor="#aaa"
                value={input}
                onChangeText={setInput}
                onSubmitEditing={() => send()}
                returnKeyType="send"
                maxLength={200}
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={() => send()}
                accessibilityLabel="Send"
              >
                <Ionicons name="send" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.fab, { marginBottom: bottom - 12 }]}
          onPress={() => setOpen((prev) => !prev)}
          accessibilityLabel={open ? "Close chat" : "Ask Bluenolia"}
          activeOpacity={0.85}
        >
          <Ionicons
            name={open ? "close" : "chatbubble-ellipses"}
            size={24}
            color="#fff"
          />
          {!open && <Text style={styles.fabText}>Ask</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  overlayInner: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    paddingRight: 16,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#5a6283",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  fabText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    marginTop: -2,
  },
  panel: {
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  header: {
    backgroundColor: "#5a6283",
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  messages: {
    flex: 1,
  },
  messagesContent: {
    padding: 12,
  },
  row: {
    flexDirection: "row",
    marginBottom: 8,
  },
  rowUser: {
    justifyContent: "flex-end",
  },
  bubble: {
    maxWidth: "85%",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  botBubble: {
    backgroundColor: "#f2f3f8",
  },
  userBubble: {
    backgroundColor: "#5a6283",
  },
  botText: {
    color: "#333",
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: "#fff",
    fontSize: 14,
    lineHeight: 20,
  },
  action: {
    marginTop: 8,
  },
  actionText: {
    color: "#5a6283",
    fontWeight: "bold",
    fontSize: 14,
  },
  suggestions: {
    flexGrow: 0,
    paddingTop: 6,
  },
  suggestionsContent: {
    paddingHorizontal: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    fontSize: 14,
    marginRight: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#5a6283",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default ChatBot;
