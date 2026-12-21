import Foundation

/// Etapa de dominio de una palabra dentro del ciclo de aprendizaje.
enum MasteryStage: Int, Codable, CaseIterable {
    case new = 0            // Introducida, aún no repasada
    case recognizing = 1    // El usuario reconoce el significado (opción múltiple)
    case producing = 2      // El usuario debe escribirla activamente
    case mastered = 3       // Superó varios repasos correctos seguidos

    var label: String {
        switch self {
        case .new: return "Nueva"
        case .recognizing: return "Reconociendo"
        case .producing: return "Practicando"
        case .mastered: return "Dominada"
        }
    }
}

/// Estado de repetición espaciada de una palabra para un usuario.
/// Implementa una variante simplificada del algoritmo SM-2 (usado en Anki).
struct SRSCard: Identifiable, Codable {
    let id: UUID
    let wordId: UUID
    var easeFactor: Double        // Factor de facilidad, mínimo 1.3
    var intervalDays: Double      // Días hasta el próximo repaso
    var repetitions: Int          // Repasos correctos consecutivos
    var stage: MasteryStage
    var dueDate: Date
    var lastReviewed: Date?
    var consecutiveCorrectAtMastery: Int // Contador para pasar a "mastered"

    init(wordId: UUID) {
        self.id = UUID()
        self.wordId = wordId
        self.easeFactor = 2.5
        self.intervalDays = 0
        self.repetitions = 0
        self.stage = .new
        self.dueDate = Date()
        self.lastReviewed = nil
        self.consecutiveCorrectAtMastery = 0
    }

    var isDue: Bool {
        dueDate <= Date()
    }
}
