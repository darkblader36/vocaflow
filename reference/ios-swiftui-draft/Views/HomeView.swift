import SwiftUI

struct HomeView: View {
    @EnvironmentObject var store: ProgressStore
    @State private var showLesson = false
    @State private var showExam = false
    @State private var showPaywall = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    header

                    streakCard

                    progressCard

                    Button {
                        showLesson = true
                    } label: {
                        HStack {
                            Image(systemName: "book.fill")
                            Text(store.dueWords.isEmpty ? "No hay repasos pendientes" : "Comenzar lección (\(min(store.dueWords.count, 15)) palabras)")
                                .fontWeight(.semibold)
                        }
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.accentColor)
                        .foregroundColor(.white)
                        .cornerRadius(16)
                    }
                    .disabled(store.dueWords.isEmpty)
                    .padding(.horizontal)

                    Button {
                        showExam = true
                    } label: {
                        HStack {
                            Image(systemName: "checklist")
                            Text("Presentar examen")
                                .fontWeight(.semibold)
                        }
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color(.secondarySystemBackground))
                        .foregroundColor(.primary)
                        .cornerRadius(16)
                    }
                    .padding(.horizontal)

                    if !store.isPremium {
                        upgradeCard
                    }
                }
                .padding(.vertical)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Mi vocabulario")
        }
        .sheet(isPresented: $showLesson) {
            LessonSessionView().environmentObject(store)
        }
        .sheet(isPresented: $showExam) {
            ExamView().environmentObject(store)
        }
        .sheet(isPresented: $showPaywall) {
            PaywallView().environmentObject(store)
        }
    }

    private var header: some View {
        HStack {
            VStack(alignment: .leading) {
                Text("¡Hola de nuevo! 👋")
                    .font(.title2)
                    .fontWeight(.bold)
                Text(store.isPremium ? "Plan Premium" : "Plan Gratuito")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            Spacer()
        }
        .padding(.horizontal)
    }

    private var streakCard: some View {
        HStack(spacing: 16) {
            statBlock(icon: "flame.fill", color: .orange, value: "\(store.currentStreak)", label: "Racha (días)")
            statBlock(icon: "checkmark.seal.fill", color: .green, value: "\(store.masteredCount)", label: "Dominadas")
            statBlock(icon: "book.closed.fill", color: .blue, value: "\(store.totalAvailableCount)", label: "Disponibles")
        }
        .padding(.horizontal)
    }

    private func statBlock(icon: String, color: Color, value: String, label: String) -> some View {
        VStack(spacing: 6) {
            Image(systemName: icon).foregroundColor(color)
            Text(value).font(.headline)
            Text(label).font(.caption2).foregroundColor(.secondary)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 12)
        .background(Color(.secondarySystemBackground))
        .cornerRadius(14)
    }

    private var progressCard: some View {
        let fraction = store.totalAvailableCount > 0 ? Double(store.masteredCount) / Double(store.totalAvailableCount) : 0

        return VStack(alignment: .leading, spacing: 8) {
            Text("Progreso general")
                .font(.subheadline)
                .fontWeight(.semibold)
            ProgressView(value: fraction)
                .tint(.accentColor)
            Text("\(store.masteredCount) de \(store.totalAvailableCount) palabras dominadas")
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(16)
        .padding(.horizontal)
    }

    private var upgradeCard: some View {
        Button { showPaywall = true } label: {
            VStack(alignment: .leading, spacing: 6) {
                Text("Desbloquea todo el vocabulario ✨")
                    .fontWeight(.bold)
                Text("Pasa de 150 a más de 1000 palabras, exámenes ilimitados y modo offline.")
                    .font(.caption)
                    .opacity(0.9)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding()
            .background(
                LinearGradient(colors: [.purple, .blue], startPoint: .leading, endPoint: .trailing)
            )
            .foregroundColor(.white)
            .cornerRadius(16)
        }
        .padding(.horizontal)
    }
}
