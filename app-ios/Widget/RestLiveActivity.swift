import ActivityKit
import SwiftUI
import WidgetKit

@main
struct FonteWidgets: WidgetBundle {
    var body: some Widget { RestLiveActivity() }
}

private let orange = Color(red: 1.0, green: 0.42, blue: 0.16)
private let bg = Color(red: 0.043, green: 0.047, blue: 0.063)

struct RestLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: RestAttributes.self) { ctx in
            RestLockView(state: ctx.state)
                .activityBackgroundTint(bg)
                .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { ctx in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Label("Repos", systemImage: "dumbbell.fill")
                        .font(.headline)
                        .foregroundStyle(orange)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Text(timerInterval: ctx.state.start...ctx.state.end, countsDown: true)
                        .font(.title2.weight(.bold))
                        .monospacedDigit()
                        .foregroundStyle(orange)
                        .multilineTextAlignment(.trailing)
                        .frame(maxWidth: 90)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    Text(ctx.state.next.isEmpty ? "Prochaine série" : ctx.state.next)
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
            } compactLeading: {
                Image(systemName: "dumbbell.fill").foregroundStyle(orange)
            } compactTrailing: {
                Text(timerInterval: ctx.state.start...ctx.state.end, countsDown: true)
                    .monospacedDigit()
                    .foregroundStyle(orange)
                    .frame(maxWidth: 44)
            } minimal: {
                Image(systemName: "timer").foregroundStyle(orange)
            }
            .keylineTint(orange)
        }
    }
}

struct RestLockView: View {
    let state: RestAttributes.ContentState

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .center, spacing: 12) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("FONTE · REPOS")
                        .font(.caption.weight(.heavy))
                        .foregroundStyle(orange)
                    Text(state.next.isEmpty ? "Prochaine série" : state.next)
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(.white)
                        .lineLimit(2)
                }
                Spacer(minLength: 8)
                Text(timerInterval: state.start...state.end, countsDown: true)
                    .font(.system(size: 44, weight: .semibold, design: .rounded))
                    .monospacedDigit()
                    .foregroundStyle(orange)
                    .multilineTextAlignment(.trailing)
                    .frame(maxWidth: 130, alignment: .trailing)
            }
            ProgressView(timerInterval: state.start...state.end, countsDown: true) {
                EmptyView()
            } currentValueLabel: {
                EmptyView()
            }
            .tint(orange)
        }
        .padding(16)
    }
}
