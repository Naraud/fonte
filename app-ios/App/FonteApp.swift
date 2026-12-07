import SwiftUI

@main
struct FonteApp: App {
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            WebContainer()
                .ignoresSafeArea()
                .background(Color("LaunchBg").ignoresSafeArea())
                .preferredColorScheme(.dark)
        }
        .onChange(of: phase) { p in
            if p == .active { RestManager.shared.appBecameActive() }
        }
    }
}
