import { isAcceptedAnswer } from "@vernora/content-schema";
import { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import { Card, FeedbackBanner, PrimaryButton } from "../../../components/ui";
import type { ExerciseProps } from "../exercise-types";

export function FillBlankExercise({
  exercise,
  onComplete,
}: ExerciseProps<"FILL_BLANK">) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const correct = isAcceptedAnswer(answer, exercise.acceptedAnswers);
  const [before, after] = exercise.sentence.split("___");

  function submit() {
    setSubmitted(true);
    onComplete(correct);
  }

  return (
    <Card>
      <Text style={styles.instruction}>{exercise.instruction.en}</Text>
      <Text style={styles.sentence}>
        {before}
        <Text style={styles.blank}>{answer || "____"}</Text>
        {after}
      </Text>
      <TextInput
        style={styles.input}
        placeholder="빈칸을 채우세요"
        value={answer}
        onChangeText={setAnswer}
        editable={!submitted}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {!submitted && (
        <PrimaryButton
          label="Check"
          onPress={submit}
          disabled={answer.trim().length === 0}
        />
      )}
      {submitted && (
        <FeedbackBanner correct={correct}>
          {!correct && (
            <Text>Accepted answers: {exercise.acceptedAnswers.join(" / ")}</Text>
          )}
          {/* Only after submitting: some translations contain the answer. */}
          <Text>{exercise.translation.en}</Text>
        </FeedbackBanner>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  instruction: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  sentence: { fontSize: 26, fontWeight: "700", marginBottom: 12 },
  blank: { color: "#4f46e5" },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    backgroundColor: "#ffffff",
  },
});
