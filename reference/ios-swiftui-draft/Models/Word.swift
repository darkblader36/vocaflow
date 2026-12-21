import Foundation

/// Representa una palabra de vocabulario en inglés con su información de aprendizaje.
struct Word: Identifiable, Codable, Hashable {
    let id: UUID
    let english: String          // Ej: "apple"
    let spanishTranslation: String // Ej: "manzana"
    let spanishPhonetic: String  // Pronunciación aproximada en español, ej: "ápel"
    let category: String         // Ej: "Comida", "Viajes", "Trabajo"
    let exampleSentenceEn: String
    let exampleSentenceEs: String
    let difficultyRank: Int      // Orden de frecuencia/dificultad (1 = más básico)
    let isFreeTier: Bool         // true si pertenece a las primeras 150 palabras gratuitas

    init(
        id: UUID = UUID(),
        english: String,
        spanishTranslation: String,
        spanishPhonetic: String,
        category: String,
        exampleSentenceEn: String,
        exampleSentenceEs: String,
        difficultyRank: Int,
        isFreeTier: Bool
    ) {
        self.id = id
        self.english = english
        self.spanishTranslation = spanishTranslation
        self.spanishPhonetic = spanishPhonetic
        self.category = category
        self.exampleSentenceEn = exampleSentenceEn
        self.exampleSentenceEs = exampleSentenceEs
        self.difficultyRank = difficultyRank
        self.isFreeTier = isFreeTier
    }
}
