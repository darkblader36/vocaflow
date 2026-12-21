import Foundation

/// Calidad de la respuesta del usuario en un repaso.
enum ReviewQuality: Int {
    case again = 0   // Falló completamente
    case hard = 1    // Acertó con dificultad
    case good = 2    // Acertó bien
    case easy = 3    // Acertó fácilmente
}

/// Motor que actualiza una SRSCard según la respuesta del usuario.
/// Basado en una versión simplificada de SM-2, adaptada a 4 niveles de respuesta.
enum SRSEngine {

    /// Número de aciertos "good/easy" consecutivos necesarios para considerar
    /// una palabra oficialmente "dominada".
    static let repetitionsToMaster = 5

    static func review(card: SRSCard, quality: ReviewQuality) -> SRSCard {
        var updated = card
        updated.lastReviewed = Date()

        switch quality {
        case .again:
            // Falló: se reinicia el intervalo y vuelve a etapa de reconocimiento.
            updated.repetitions = 0
            updated.intervalDays = 0.007 // ~10 minutos, vuelve a aparecer pronto
            updated.easeFactor = max(1.3, updated.easeFactor - 0.2)
            updated.stage = .recognizing
            updated.consecutiveCorrectAtMastery = 0

        case .hard:
            updated.repetitions += 1
            updated.easeFactor = max(1.3, updated.easeFactor - 0.15)
            updated.intervalDays = nextInterval(current: updated.intervalDays, ease: updated.easeFactor, repetitions: updated.repetitions)
            advanceStageIfNeeded(&updated, correct: true)

        case .good:
            updated.repetitions += 1
            updated.intervalDays = nextInterval(current: updated.intervalDays, ease: updated.easeFactor, repetitions: updated.repetitions)
            advanceStageIfNeeded(&updated, correct: true)

        case .easy:
            updated.repetitions += 1
            updated.easeFactor += 0.15
            updated.intervalDays = nextInterval(current: updated.intervalDays, ease: updated.easeFactor, repetitions: updated.repetitions) * 1.3
            advanceStageIfNeeded(&updated, correct: true)
        }

        updated.dueDate = Calendar.current.date(
            byAdding: .minute,
            value: Int(updated.intervalDays * 24 * 60),
            to: Date()
        ) ?? Date()

        return updated
    }

    private static func nextInterval(current: Double, ease: Double, repetitions: Int) -> Double {
        switch repetitions {
        case 0: return 0.007
        case 1: return 1
        case 2: return 3
        default: return max(1, current) * ease
        }
    }

    private static func advanceStageIfNeeded(_ card: inout SRSCard, correct: Bool) {
        guard correct else { return }

        switch card.stage {
        case .new:
            card.stage = .recognizing
        case .recognizing:
            // Tras un par de aciertos reconociendo, pasa a producción activa (escribir).
            if card.repetitions >= 2 { card.stage = .producing }
        case .producing:
            card.consecutiveCorrectAtMastery += 1
            if card.consecutiveCorrectAtMastery >= repetitionsToMaster {
                card.stage = .mastered
            }
        case .mastered:
            break
        }
    }

    /// Cuando el usuario falla una palabra en un examen, se reinserta al ciclo
    /// de repaso con prioridad alta, aunque ya estuviera "dominada".
    static func demoteAfterExamFailure(card: SRSCard) -> SRSCard {
        var updated = card
        updated.stage = .recognizing
        updated.repetitions = max(0, updated.repetitions - 2)
        updated.consecutiveCorrectAtMastery = 0
        updated.intervalDays = 0.01
        updated.dueDate = Date()
        return updated
    }
}
