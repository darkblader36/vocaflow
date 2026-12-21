import Foundation

enum SampleWords {
    /// Muestra inicial de 20 palabras. En producción, este set se amplía a
    /// 150 palabras gratuitas + 1000-2000 palabras Premium, idealmente
    /// cargadas desde un backend (Firebase/Supabase) en vez de estar en código.
    static let all: [Word] = [
        Word(english: "hello", spanishTranslation: "hola", spanishPhonetic: "jelóu",
             category: "Básico", exampleSentenceEn: "Hello, how are you?",
             exampleSentenceEs: "Hola, ¿cómo estás?", difficultyRank: 1, isFreeTier: true),

        Word(english: "water", spanishTranslation: "agua", spanishPhonetic: "wóter",
             category: "Comida", exampleSentenceEn: "I drink water every day.",
             exampleSentenceEs: "Bebo agua todos los días.", difficultyRank: 2, isFreeTier: true),

        Word(english: "house", spanishTranslation: "casa", spanishPhonetic: "jáus",
             category: "Hogar", exampleSentenceEn: "This is my house.",
             exampleSentenceEs: "Esta es mi casa.", difficultyRank: 3, isFreeTier: true),

        Word(english: "friend", spanishTranslation: "amigo", spanishPhonetic: "frend",
             category: "Personas", exampleSentenceEn: "She is my best friend.",
             exampleSentenceEs: "Ella es mi mejor amiga.", difficultyRank: 4, isFreeTier: true),

        Word(english: "food", spanishTranslation: "comida", spanishPhonetic: "fud",
             category: "Comida", exampleSentenceEn: "The food is delicious.",
             exampleSentenceEs: "La comida está deliciosa.", difficultyRank: 5, isFreeTier: true),

        Word(english: "work", spanishTranslation: "trabajo", spanishPhonetic: "wörk",
             category: "Trabajo", exampleSentenceEn: "I go to work by bus.",
             exampleSentenceEs: "Voy al trabajo en autobús.", difficultyRank: 6, isFreeTier: true),

        Word(english: "school", spanishTranslation: "escuela", spanishPhonetic: "skúl",
             category: "Educación", exampleSentenceEn: "My children go to school.",
             exampleSentenceEs: "Mis hijos van a la escuela.", difficultyRank: 7, isFreeTier: true),

        Word(english: "airport", spanishTranslation: "aeropuerto", spanishPhonetic: "érport",
             category: "Viajes", exampleSentenceEn: "The airport is far from here.",
             exampleSentenceEs: "El aeropuerto está lejos de aquí.", difficultyRank: 8, isFreeTier: true),

        Word(english: "money", spanishTranslation: "dinero", spanishPhonetic: "máni",
             category: "Trabajo", exampleSentenceEn: "I need more money.",
             exampleSentenceEs: "Necesito más dinero.", difficultyRank: 9, isFreeTier: true),

        Word(english: "time", spanishTranslation: "tiempo", spanishPhonetic: "táim",
             category: "Básico", exampleSentenceEn: "I don't have time today.",
             exampleSentenceEs: "No tengo tiempo hoy.", difficultyRank: 10, isFreeTier: true),

        Word(english: "family", spanishTranslation: "familia", spanishPhonetic: "fámili",
             category: "Personas", exampleSentenceEn: "I love my family.",
             exampleSentenceEs: "Amo a mi familia.", difficultyRank: 11, isFreeTier: true),

        Word(english: "phone", spanishTranslation: "teléfono", spanishPhonetic: "fóun",
             category: "Tecnología", exampleSentenceEn: "Can I use your phone?",
             exampleSentenceEs: "¿Puedo usar tu teléfono?", difficultyRank: 12, isFreeTier: true),

        Word(english: "hotel", spanishTranslation: "hotel", spanishPhonetic: "joutél",
             category: "Viajes", exampleSentenceEn: "We are staying at a hotel.",
             exampleSentenceEs: "Nos estamos quedando en un hotel.", difficultyRank: 13, isFreeTier: true),

        Word(english: "morning", spanishTranslation: "mañana (del día)", spanishPhonetic: "mórning",
             category: "Tiempo", exampleSentenceEn: "Good morning, everyone.",
             exampleSentenceEs: "Buenos días a todos.", difficultyRank: 14, isFreeTier: true),

        Word(english: "night", spanishTranslation: "noche", spanishPhonetic: "náit",
             category: "Tiempo", exampleSentenceEn: "See you tonight.",
             exampleSentenceEs: "Nos vemos esta noche.", difficultyRank: 15, isFreeTier: true),

        // A partir de aquí, palabras de ejemplo del nivel Premium (isFreeTier: false)
        Word(english: "achievement", spanishTranslation: "logro", spanishPhonetic: "achívment",
             category: "Trabajo", exampleSentenceEn: "Graduating was a big achievement.",
             exampleSentenceEs: "Graduarme fue un gran logro.", difficultyRank: 320, isFreeTier: false),

        Word(english: "negotiate", spanishTranslation: "negociar", spanishPhonetic: "nigóushieit",
             category: "Trabajo", exampleSentenceEn: "We need to negotiate the price.",
             exampleSentenceEs: "Necesitamos negociar el precio.", difficultyRank: 450, isFreeTier: false),

        Word(english: "environment", spanishTranslation: "medio ambiente", spanishPhonetic: "envaiörment",
             category: "General", exampleSentenceEn: "We must protect the environment.",
             exampleSentenceEs: "Debemos proteger el medio ambiente.", difficultyRank: 380, isFreeTier: false),

        Word(english: "opportunity", spanishTranslation: "oportunidad", spanishPhonetic: "aportúniti",
             category: "General", exampleSentenceEn: "This is a great opportunity.",
             exampleSentenceEs: "Esta es una gran oportunidad.", difficultyRank: 290, isFreeTier: false),

        Word(english: "improve", spanishTranslation: "mejorar", spanishPhonetic: "imprúv",
             category: "General", exampleSentenceEn: "I want to improve my English.",
             exampleSentenceEs: "Quiero mejorar mi inglés.", difficultyRank: 260, isFreeTier: false),
    ]

    static let freeTierWordLimit = 150
}
