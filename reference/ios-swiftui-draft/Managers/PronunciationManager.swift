import AVFoundation

/// Reproduce la pronunciación en inglés de una palabra usando el sintetizador
/// de voz nativo de iOS (AVSpeechSynthesizer). No requiere archivos de audio.
final class PronunciationManager: ObservableObject {
    private let synthesizer = AVSpeechSynthesizer()
    @Published var isSpeaking = false

    func speak(_ text: String) {
        // Detiene cualquier reproducción anterior antes de empezar una nueva.
        if synthesizer.isSpeaking {
            synthesizer.stopSpeaking(at: .immediate)
        }

        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = AVSpeechSynthesisVoice(language: "en-US")
        utterance.rate = 0.42 // Un poco más lento que el default, ideal para principiantes
        utterance.pitchMultiplier = 1.0

        isSpeaking = true
        synthesizer.speak(utterance)

        // Estimación simple para resetear el estado visual del botón.
        DispatchQueue.main.asyncAfter(deadline: .now() + Double(text.count) * 0.09 + 0.6) { [weak self] in
            self?.isSpeaking = false
        }
    }
}
