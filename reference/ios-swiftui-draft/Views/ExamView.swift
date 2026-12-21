import SwiftUI

struct ExamView: View {
    @EnvironmentObject var store: ProgressStore
    @Environment(\.dismiss) var dismiss
    @StateObject private var pronunciation = PronunciationManager()

    @State private var questions: [Word] = []
    @State private var currentIndex = 0
    @State private var userAnswer = ""
    @State private var results: [(word: Word, correct: Bool)] = []
    @State private var showResult = false
    @State private var isFinished = false

    var body: some View {
        NavigationStack {
            Group {
                if isFinished {
                    resultsView
                } else if !questions.isEmpty {
                    examQuestionView
                } else {
                    ProgressView("Preparando examen...")
                }
            }
            .navigationTitle("Examen de vocabulario")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Salir") { dismiss() }
                }
            }
            .onAppear { setUpExam() }
        }
    }

    private func setUpExam() {
        // Examen sobre TODAS las palabras ya introducidas dentro del plan del usuario
        // (no solo las 100/150 gratuitas si el usuario es Premium).
        questions = store.examCandidates().shuffled()
    }

    private var examQuestionView: some View {
        let word = questions[currentIndex]

        return VStack(spacing: 20) {
            Text("Pregunta \(currentIndex + 1) de \(questions.count)")
                .font(.caption)
                .foregroundColor(.secondary)

            Spacer()

            Text("¿Cómo se dice \"\(word.spanishTranslation)\" en inglés?")
                .font(.title3)
                .fontWeight(.semibold)
                .multilineTextAlignment(.center)
                .padding(.horizontal)

            Button(action: { pronunciation.speak(word.english) }) {
                Label("Escuchar pista", systemImage: "speaker.wave.2")
                    .font(.footnote)
            }
            .opacity(showResult ? 1 : 0.5)
            .disabled(!showResult)

            TextField("Escribe la palabra en inglés", text: $userAnswer)
                .textFieldStyle(.roundedBorder)
                .autocapitalization(.none)
                .disableAutocorrection(true)
                .padding(.horizontal)
                .disabled(showResult)

            if showResult {
                let isCorrect = checkAnswer(word: word)
                Label(
                    isCorrect ? "¡Correcto!" : "La respuesta correcta era: \(word.english)",
                    systemImage: isCorrect ? "checkmark.circle.fill" : "xmark.circle.fill"
                )
                .foregroundColor(isCorrect ? .green : .red)
                .font(.subheadline)
            }

            Spacer()

            Button(showResult ? "Siguiente" : "Comprobar") {
                if showResult {
                    goToNext()
                } else {
                    submitAnswer(word: word)
                }
            }
            .buttonStyle(.borderedProminent)
            .disabled(!showResult && userAnswer.trimmingCharacters(in: .whitespaces).isEmpty)
            .padding(.bottom)
        }
        .padding(.top)
    }

    private func checkAnswer(word: Word) -> Bool {
        userAnswer.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() == word.english.lowercased()
    }

    private func submitAnswer(word: Word) {
        let correct = checkAnswer(word: word)
        results.append((word: word, correct: correct))
        if !correct {
            store.recordExamFailure(wordId: word.id)
        }
        showResult = true
    }

    private func goToNext() {
        userAnswer = ""
        showResult = false
        if currentIndex + 1 < questions.count {
            currentIndex += 1
        } else {
            isFinished = true
        }
    }

    private var scorePercentage: Int {
        guard !results.isEmpty else { return 0 }
        let correctCount = results.filter { $0.correct }.count
        return Int((Double(correctCount) / Double(results.count)) * 100)
    }

    private var resultsView: some View {
        VStack(spacing: 20) {
            Image(systemName: scorePercentage >= 70 ? "star.fill" : "arrow.clockwise.circle.fill")
                .font(.system(size: 64))
                .foregroundColor(scorePercentage >= 70 ? .yellow : .orange)

            Text("\(scorePercentage)% correcto")
                .font(.largeTitle)
                .fontWeight(.bold)

            Text("\(results.filter { $0.correct }.count) de \(results.count) palabras correctas")
                .foregroundColor(.secondary)

            if scorePercentage >= 70 {
                Text("¡Nivel superado! Las palabras que fallaste volverán a tu repaso diario.")
                    .multilineTextAlignment(.center)
                    .padding(.horizontal)
            } else {
                Text("Sigue practicando: las palabras falladas se priorizarán en tu próxima lección.")
                    .multilineTextAlignment(.center)
                    .padding(.horizontal)
            }

            Button("Volver al inicio") { dismiss() }
                .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}
