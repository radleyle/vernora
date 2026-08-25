import { Link, Stack } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/ui";
import { useRemovePhrase, useSavedPhrases } from "../features/phrases/use-saved-phrases";
import { speakKorean } from "../lib/tts";
import { useSession } from "../providers/session-provider";


export default function PhrasesScreen() {
  const { session } = useSession();
  const phrases = useSavedPhrases();
  const removePhrase = useRemovePhrase();
  
  if (!session) {
    return (
      <ScrollView style={styles.container}>
        <Stack.Screen options={{ title: "Saved phrases" }} />
        <Text style={styles.body}>Sign in to keep a notebook of words.</Text>
        <Link href="/sign-in" style={styles.link}>
          Sign in
        </Link>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: "Saved phrases" }} />
      {phrases.isPending && <Text style={styles.muted}>Loading…</Text>}
      {phrases.isError && (
        <Text style={styles.error}>
          Could not load saved phrases.
          {"\n"}
          {phrases.error instanceof Error
            ? phrases.error.message
            : "Unknown error"}
          {"\n"}
          Restart the API after adding the phrases module: stop whatever is
          on port 8080, then from services/api run ./gradlew bootRun.
        </Text>
      )}
      {phrases.data?.phrases.length === 0 && (
        <Text style={styles.body}>
          Nothing saved yet. Open a lesson, tap Save on a word.
        </Text>
      )}
      {phrases.data?.phrases.map((phrase) => (
        <Card key={phrase.phraseId}>
          <View style={styles.phraseRow}>
            <Pressable
              style={styles.phraseSpeak}
              onPress={() => speakKorean(phrase.korean)}
            >
              <Text style={styles.korean}>🔊 {phrase.korean}</Text>
              {phrase.romanization ? (
                <Text style={styles.muted}>{phrase.romanization}</Text>
              ) : null}
              <Text style={styles.meaning}>{phrase.meaningEn}</Text>
            </Pressable>
            <Pressable
              onPress={() => removePhrase.mutate(phrase.phraseId)}
              disabled={removePhrase.isPending}
              hitSlop={8}
              style={styles.removeHit}
            >
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f7f7fb" },
  body: { fontSize: 16, lineHeight: 24, marginBottom: 12 },
  link: { color: "#4f46e5", fontWeight: "600" },
  muted: { color: "#6b7280", fontSize: 13, marginBottom: 4 },
  error: { color: "#b91c1c" },
  korean: { fontSize: 18, fontWeight: "700", marginBottom: 2 },
  meaning: { fontSize: 15, color: "#374151" },
  phraseRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  phraseSpeak: { flex: 1 },
  removeHit: {
    backgroundColor: "#fef2f2",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  remove: { color: "#b91c1c", fontWeight: "700", fontSize: 13 },
});