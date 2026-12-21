import SwiftUI

struct LessonSessionView: View {
    @EnvironmentObject var store: ProgressStore
    @Environment(\.dismiss) var dismiss

    @State private var queue: [Word] = []
    @State private var sessionCompleted = false

    var body: some View {
        NavigationStack {
            VStack {
                if sessionCompleted || queue.isEmpty {
                    completionView
                } else {
                    ProgressView(value: progressFraction)
                        .padding(.horizontal)
                        .padding(.top, 8)

                    FlashcardView(word: queue[0]) { quality in
                        store.recordReview(wordId: queue[0].id, quality: quality)
                        advance()
                    }
                }
            }
            .navigationTitle("Lección de hoy")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cerrar") { dismiss() }
                }
            }
            .onAppear {
                queue = Array(store.dueWords.prefix(15)) // Sesiones cortas: 5-10 min
            }
        }
    }

    private var progressFraction: Double {
        let total = max(1, initialCount)
        return Double(total - queue.count) / Double(total)
    }

    @State private var initialCount = 1

    private func advance() {
        queue.removeFirst()
        if queue.isEmpty { sessionCompleted = true }
    }

    private var completionView: some View {
        VStack(spacing: 16) {
            Image(systemName: "checkmark.seal.fill")
                .font(.system(size: 64))
                .foregroundColor(.green)
            Text("¡Lección completada!")
                .font(.title2)
                .fontWeight(.bold)
            Text("Volvé mañana para seguir reforzando tu vocabulario.")
                .font(.subheadline)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
            Button("Volver al inicio") { dismiss() }
                .buttonStyle(.borderedProminent)
                .padding(.top, 8)
        }
        .padding()
    }
}
