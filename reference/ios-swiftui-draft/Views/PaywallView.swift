import SwiftUI

struct PaywallView: View {
    @EnvironmentObject var store: ProgressStore
    @Environment(\.dismiss) var dismiss

    private let features = [
        ("book.fill", "Más de 1000 palabras", "En vez de las 150 del plan gratuito"),
        ("infinity", "Repasos y exámenes ilimitados", "Sin límite diario de tarjetas"),
        ("wifi.slash", "Modo offline completo", "Estudia sin conexión a internet"),
        ("chart.bar.fill", "Estadísticas avanzadas", "Seguimiento detallado de tu progreso"),
        ("nosign", "Cero anuncios, siempre", "La app nunca mostrará publicidad")
    ]

    var body: some View {
        NavigationStack {
            VStack(spacing: 24) {
                Text("Desbloquea tu inglés 🚀")
                    .font(.title)
                    .fontWeight(.bold)
                    .padding(.top)

                VStack(spacing: 16) {
                    ForEach(features, id: \.1) { icon, title, subtitle in
                        HStack(spacing: 14) {
                            Image(systemName: icon)
                                .font(.title3)
                                .foregroundColor(.accentColor)
                                .frame(width: 30)
                            VStack(alignment: .leading) {
                                Text(title).fontWeight(.semibold)
                                Text(subtitle).font(.caption).foregroundColor(.secondary)
                            }
                            Spacer()
                        }
                    }
                }
                .padding()
                .background(Color(.secondarySystemBackground))
                .cornerRadius(16)
                .padding(.horizontal)

                Spacer()

                VStack(spacing: 10) {
                    Button {
                        // Aquí se integraría StoreKit 2 para procesar la compra real.
                        store.isPremium = true
                        dismiss()
                    } label: {
                        Text("Prueba 7 días gratis — luego $49.99/año")
                            .fontWeight(.bold)
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(Color.accentColor)
                            .foregroundColor(.white)
                            .cornerRadius(14)
                    }

                    Button("Mensual — $6.99/mes") {
                        store.isPremium = true
                        dismiss()
                    }
                    .font(.footnote)
                }
                .padding(.horizontal)
                .padding(.bottom)
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cerrar") { dismiss() }
                }
            }
        }
    }
}
