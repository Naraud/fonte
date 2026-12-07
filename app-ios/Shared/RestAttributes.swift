import ActivityKit
import Foundation

/// Repos en cours, affiché sur l’écran verrouillé et dans la Dynamic Island.
struct RestAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        /// Début et fin du repos : le compte à rebours est calculé par iOS, sans réveiller l’appli.
        var start: Date
        var end: Date
        /// Prochaine série, par exemple « Tirage vertical, série 2/4 · 50 kg × 8-10 ».
        var next: String
    }
}
