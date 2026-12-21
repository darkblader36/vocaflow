import SwiftUI

struct FlashcardView: View {
    @EnvironmentObject var store: ProgressStore
    @StateObject private var pronunciation = PronunciationManager()

    let word: Word
    var onAnswer: (ReviewQuality) -> Void

    @State private var isRevealed = false

    var body: some View {
        VStack(spacing: 24) {
            Text(word.category.uppercased())
                .font(.caption)
                .fontWeight(.semibold)
                .foregroundColor(.secondary)
                .padding(.top, 8)

            Spacer()

            // Palabra en inglés
            Text(word.english)
                .font(.system(size: 40, weight: .bold, design: .rounded))
                .multilineTextAlignment(.center)

            // Botón de audio: pronuncia la palabra en inglés
            Button(action: { pronunciation.speak(word.english) }) {
                Image(systemName: pronunciation.isSpeaking ? "speaker.wave.3.fill" : "speaker.wave.2.fill")
                    .font(.system(size: 28))
                    .foregroundColor(.white)
                    .padding(18)
                    .background(Circle().fill(Color.accentColor))
            }
            .accessibilityLabel("Escuchar pronunciación")

            // Pronunciación aproximada en español
            Text("Se pronuncia: \"\(word.spanishPhonetic)\"")
                .font(.subheadline)
                .foregroundColor(.secondary)

            if isRevealed {
                VStack(spacing: 10) {
                    Divider().padding(.vertical, 4)

                    Text(word.spanishTranslation.capitalized)
                        .font(.title2)
                        .fontWeight(.semibold)
                        .foregroundColor(.primary)

                    VStack(spacing: 4) {
                        Text(word.exampleSentenceEn)
                            .italic()
                        Text(word.exampleSentenceEs)
                            .foregroundColor(.secondary)
                    }
                    .font(.callout)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal)
                }
                .transition(.opacity.combined(with: .move(edge: .top)))
            }

            Spacer()

            if !isRevealed {
                Button {
                    withAnimation { isRevealed = true }
                } label: {
                    Text("Mostrar traducción")
                        .fontWeight(.semibold)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.accentColor.opacity(0.15))
                        .foregroundColor(.accentColor)
                        .cornerRadius(14)
                }
                .padding(.horizontal)
            } else {
                answerButtons
            }
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 24)
                .fill(Color(.secondarySystemBackground))
        )
        .padding()
        .onAppear {
            // Reproduce automáticamente al mostrar la tarjeta, ideal para principiantes.
            pronunciation.speak(word.english)
        }
        .onChange(of: word.id) { _ in
            isRevealed = false
        }
    }

    private var answerButtons: some View {
        HStack(spacing: 10) {
            answerButton(title: "De nuevo", color: .red, quality: .again)
            answerButton(title: "Difícil", color: .orange, quality: .hard)
            answerButton(title: "Bien", color: .green, quality: .good)
            answerButton(title: "Fácil", color: .blue, quality: .easy)
        }
        .padding(.horizontal)
    }

    private func answerButton(title: String, color: Color, quality: ReviewQuality) -> some View {
        Button {
            onAnswer(quality)
            withAnimation { isRevealed = false }
        } label: {
            Text(title)
                .font(.footnote)
                .fontWeight(.semibold)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 10)
                .background(color.opacity(0.15))
                .foregroundColor(color)
                .cornerRadius(10)
        }
    }
}
