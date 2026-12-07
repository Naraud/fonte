import ActivityKit
import Foundation
import UserNotifications

/// Minuteur de repos natif : activité en direct (écran verrouillé + Dynamic Island) et alerte à la fin.
@MainActor
final class RestManager {
    static let shared = RestManager()
    private let notifId = "fonte-rest"
    private var askedNotif = false

    func start(end: Date, total: TimeInterval, next: String) {
        let now = Date()
        guard end > now.addingTimeInterval(0.5) else { stop(); return }
        let start = min(end.addingTimeInterval(-max(total, 1)), now)
        scheduleAlert(at: end, next: next)

        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }
        let state = RestAttributes.ContentState(start: start, end: end, next: next)
        let content = ActivityContent(state: state, staleDate: end.addingTimeInterval(120))
        let running = Activity<RestAttributes>.activities.filter { $0.activityState == .active }
        if let a = running.first {
            for other in running.dropFirst() { Task { await other.end(nil, dismissalPolicy: .immediate) } }
            Task { await a.update(content) }
        } else {
            _ = try? Activity.request(attributes: RestAttributes(), content: content, pushType: nil)
        }
    }

    func stop() {
        let c = UNUserNotificationCenter.current()
        c.removePendingNotificationRequests(withIdentifiers: [notifId])
        for a in Activity<RestAttributes>.activities { Task { await a.end(nil, dismissalPolicy: .immediate) } }
    }

    /// Retour dans l’appli : on retire l’alerte déjà affichée et le minuteur s’il est terminé.
    func appBecameActive() {
        UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: [notifId])
        let now = Date()
        for a in Activity<RestAttributes>.activities where a.content.state.end < now.addingTimeInterval(-2) {
            Task { await a.end(nil, dismissalPolicy: .immediate) }
        }
    }

    private func scheduleAlert(at end: Date, next: String) {
        let c = UNUserNotificationCenter.current()
        c.removePendingNotificationRequests(withIdentifiers: [notifId])
        let add = { [notifId] in
            let content = UNMutableNotificationContent()
            content.title = "C’est reparti ! 💪"
            content.body = next.isEmpty ? "Repos terminé" : next
            content.sound = .default
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(1, end.timeIntervalSinceNow), repeats: false)
            c.add(UNNotificationRequest(identifier: notifId, content: content, trigger: trigger))
        }
        if askedNotif { add(); return }
        askedNotif = true
        c.requestAuthorization(options: [.alert, .sound]) { ok, _ in if ok { add() } }
    }
}
