import Foundation
import Combine

/// Fuente única de verdad para el progreso del usuario: qué palabras existen,
/// el estado de repaso (SRS) de cada una, si el usuario es Premium, y su racha.
/// En producción, esto se sincroniza con backend (Firebase/Supabase) y se
/// persiste localmente (Core Data / SwiftData) para soportar modo offline.
final class ProgressStore: ObservableObject {
    @Published var words: [Word]
    @Published var cards: [UUID: SRSCard] // wordId -> SRSCard
    @Published var isPremium: Bool
    @Published var currentStreak: Int
    @Published var lastStudyDate: Date?

    init(words: [Word] = SampleWords.all, isPremium: Bool = false) {
        self.words = words
        self.isPremium = isPremium
        self.currentStreak = 0
        self.lastStudyDate = nil
        self.cards = Dictionary(uniqueKeysWithValues: words.map { ($0.id, SRSCard(wordId: $0.id)) })
    }

    /// Palabras disponibles para el usuario según su plan.
    var availableWords: [Word] {
        isPremium ? words : words.filter { $0.isFreeTier }
    }

    /// Palabras cuyo repaso toca hoy, ordenadas por antigüedad de vencimiento.
    var dueWords: [Word] {
        availableWords
            .filter { cards[$0.id]?.isDue ?? true }
            .sorted { (cards[$0.id]?.dueDate ?? .distantPast) < (cards[$1.id]?.dueDate ?? .distantPast) }
    }

    var masteredCount: Int {
        cards.values.filter { $0.stage == .mastered }.count
    }

    var totalAvailableCount: Int {
        availableWords.count
    }

    func recordReview(wordId: UUID, quality: ReviewQuality) {
        guard let card = cards[wordId] else { return }
        cards[wordId] = SRSEngine.review(card: card, quality: quality)
        registerStudyToday()
    }

    func recordExamFailure(wordId: UUID) {
        guard let card = cards[wordId] else { return }
        cards[wordId] = SRSEngine.demoteAfterExamFailure(card: card)
    }

    private func registerStudyToday() {
        let calendar = Calendar.current
        if let last = lastStudyDate {
            if calendar.isDateInToday(last) {
                return // ya se registró hoy
            } else if calendar.isDateInYesterday(last) {
                currentStreak += 1
            } else {
                currentStreak = 1
            }
        } else {
            currentStreak = 1
        }
        lastStudyDate = Date()
    }

    /// Palabras elegibles para un examen (ya introducidas, dentro del plan del usuario).
    func examCandidates(minCount: Int = 10) -> [Word] {
        availableWords.filter { (cards[$0.id]?.stage ?? .new) != .new }
    }
}
