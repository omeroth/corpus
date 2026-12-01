// CorpusTabBar v3 — OVERLAY-only. The CAPBridgeViewController stays the
// root view controller; we only add a UITabBar + a round brain button
// on top of its view. No addChild, no rootViewController swap, no
// WebView reparenting.
//
// Two reasons for the pivot:
//   v2.0 crashed in _addChildViewController during the rootVC swap.
//   v2.2 avoided the crash but UITabBarController painted an opaque
//   container above our reparented WebView, giving a blank screen.
//
// Shape (iOS 26):
//   - CorpusTabBar (UITabBar) pinned bottom, 4 items (home/streak/
//     thinkers/you), template images from the asset catalog. iOS 26
//     paints its own Liquid Glass background.
//   - CorpusBrainButton: round UIVisualEffectView using UIGlassEffect
//     (iOS 26), same height as the bar, trailing side, brain PNG
//     centered at ~70% of the circle. Tap → tabSelected 'brain'.
//   - Orange "bonus" dot (10pt) at the brain's top-right, toggled by
//     setBadge.
//   - JS gets nativeTabBarHeight events so --corpus-nav-space can give
//     the WebView bottom clearance.
//
// Press-and-drag lens: standalone UITabBar on iOS 26 does render the
// Liquid Glass + the system drag affordance when `isTranslucent` is
// true (default) and items are set via `items`. Whether the drag "lens"
// (the one on UITabBarController) survives on a plain UITabBar is what
// this spike confirms.
//
// JS surface:
//   isSupported() -> { supported: Bool, iosMajor: Int }
//   setVisible({ visible: Bool })
//   setSelected({ tab: String })
//   setTint({ color: "#RRGGBB" })
//   setBadge({ tab: "brain", visible: Bool })
// Events:
//   tabSelected { tab: String }
//   nativeTabBarReady { supported: Bool, height: Double }
//   nativeTabBarHeightChanged { height: Double }

import Capacitor
import Foundation
import UIKit

private enum CorpusTab: String, CaseIterable {
    case home     = "home"
    case streak   = "streak"
    case thinkers = "thinkers"
    case you      = "you"
    case brain    = "brain"
}

// MARK: - Overlay

@available(iOS 26.0, *)
final class CorpusTabBarOverlay: UIView, UITabBarDelegate {

    weak var plugin: CorpusTabbarPlugin?

    let tabBar = UITabBar()
    let brainButton = UIButton(type: .custom)
    private let brainGlass: UIVisualEffectView
    private let badgeDot = UIView()

    private let items: [UITabBarItem]

    override init(frame: CGRect) {
        // iOS 26 UIGlassEffect for the round brain affordance.
        let effect: UIVisualEffect
        if #available(iOS 26.0, *) {
            effect = UIGlassEffect()
        } else {
            effect = UIBlurEffect(style: .systemUltraThinMaterial)
        }
        self.brainGlass = UIVisualEffectView(effect: effect)

        // Render each template SVG into a 26pt bitmap so the tab bar
        // actually shows them at 26 (UITabBar ignores asset vector size
        // and clamps to its default ~25pt otherwise).
        let mk: (String, String, Int) -> UITabBarItem = { id, asset, tag in
            let raw = UIImage(named: asset)
            let sized = CorpusTabBarOverlay.rasterize(raw, pt: 26)?.withRenderingMode(.alwaysTemplate)
            let it = UITabBarItem(title: nil, image: sized, tag: tag)
            it.accessibilityIdentifier = id
            return it
        }
        self.items = [
            mk(CorpusTab.home.rawValue,     "TabHome",     0),
            mk(CorpusTab.streak.rawValue,   "TabStreak",   1),
            mk(CorpusTab.thinkers.rawValue, "TabThinkers", 2),
            mk(CorpusTab.you.rawValue,      "TabYou",      3)
        ]

        super.init(frame: frame)
        self.backgroundColor = .clear
        self.isUserInteractionEnabled = true
        buildUI()
    }
    required init?(coder: NSCoder) { fatalError() }

    private func buildUI() {
        // Tab bar
        tabBar.translatesAutoresizingMaskIntoConstraints = false
        tabBar.delegate = self
        tabBar.items = items
        tabBar.selectedItem = items.first
        addSubview(tabBar)

        // Brain glass circle
        brainGlass.translatesAutoresizingMaskIntoConstraints = false
        brainGlass.clipsToBounds = true
        addSubview(brainGlass)

        // Brain button covers the glass
        brainButton.translatesAutoresizingMaskIntoConstraints = false
        let brain = UIImage(named: "TabBrain")?.withRenderingMode(.alwaysOriginal)
        brainButton.setImage(brain, for: .normal)
        brainButton.imageView?.contentMode = .scaleAspectFit
        brainButton.addTarget(self, action: #selector(brainTapped), for: .touchUpInside)
        brainGlass.contentView.addSubview(brainButton)

        // Orange badge dot (hidden by default)
        badgeDot.translatesAutoresizingMaskIntoConstraints = false
        badgeDot.backgroundColor = UIColor(red: 1.0, green: 0.624, blue: 0.11, alpha: 1) // #FF9F1C
        badgeDot.layer.borderColor = UIColor.white.cgColor
        badgeDot.layer.borderWidth = 2
        badgeDot.layer.cornerRadius = 5
        badgeDot.isHidden = true
        badgeDot.isUserInteractionEnabled = false
        brainGlass.contentView.addSubview(badgeDot)

        // UITabBar has an intrinsicContentSize (~49pt on iOS 26 glass).
        // Without an explicit heightAnchor constraint at required
        // priority the bar collapses to intrinsic, which produced the
        // 43pt tall bar + misaligned brain center the device showed.
        let tabH = tabBar.heightAnchor.constraint(equalToConstant: 64)
        tabH.priority = .required
        NSLayoutConstraint.activate([
            // Tab bar — 64pt tall, bottom-pinned, matches brain baseline.
            tabH,
            tabBar.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 16),
            tabBar.bottomAnchor.constraint(equalTo: bottomAnchor),
            tabBar.trailingAnchor.constraint(equalTo: brainGlass.leadingAnchor, constant: -10),

            // Brain — 64pt circle, same bottom as the bar, 10pt gap.
            brainGlass.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -16),
            brainGlass.bottomAnchor.constraint(equalTo: bottomAnchor),
            brainGlass.widthAnchor.constraint(equalToConstant: 64),
            brainGlass.heightAnchor.constraint(equalToConstant: 64),

            brainButton.leadingAnchor.constraint(equalTo: brainGlass.contentView.leadingAnchor),
            brainButton.trailingAnchor.constraint(equalTo: brainGlass.contentView.trailingAnchor),
            brainButton.topAnchor.constraint(equalTo: brainGlass.contentView.topAnchor),
            brainButton.bottomAnchor.constraint(equalTo: brainGlass.contentView.bottomAnchor),

            badgeDot.widthAnchor.constraint(equalToConstant: 10),
            badgeDot.heightAnchor.constraint(equalToConstant: 10),
            badgeDot.topAnchor.constraint(equalTo: brainGlass.contentView.topAnchor, constant: 4),
            badgeDot.trailingAnchor.constraint(equalTo: brainGlass.contentView.trailingAnchor, constant: -4)
        ])

        // Brain image ~70% of the 64pt circle → 10pt inset all around.
        brainButton.imageEdgeInsets = UIEdgeInsets(top: 10, left: 10, bottom: 10, right: 10)
    }

    /// Render a vector UIImage into a square bitmap at the requested pt
    /// size (screen scale). Needed because UITabBar clamps template
    /// icons to its default size regardless of the asset's vector size.
    static func rasterize(_ image: UIImage?, pt: CGFloat) -> UIImage? {
        guard let image = image else { return nil }
        let size = CGSize(width: pt, height: pt)
        let format = UIGraphicsImageRendererFormat.default()
        format.opaque = false
        let r = UIGraphicsImageRenderer(size: size, format: format)
        return r.image { _ in
            image.draw(in: CGRect(origin: .zero, size: size))
        }
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        brainGlass.layer.cornerRadius = brainGlass.bounds.width / 2
        // One-shot diagnostic — logs real frame sizes to confirm the
        // explicit heightAnchor is winning over intrinsicContentSize.
        if !didLogFrames {
            didLogFrames = true
            NSLog("[CorpusTabbar] overlay=\(self.bounds) tabBar=\(tabBar.frame) brainGlass=\(brainGlass.frame)")
        }
    }
    private var didLogFrames = false

    @objc private func brainTapped() {
        plugin?.dispatch(tabId: CorpusTab.brain.rawValue)
    }

    // UITabBarDelegate
    func tabBar(_ tabBar: UITabBar, didSelect item: UITabBarItem) {
        let id: CorpusTab
        switch item.tag {
        case 0: id = .home
        case 1: id = .streak
        case 2: id = .thinkers
        case 3: id = .you
        default: id = .home
        }
        plugin?.dispatch(tabId: id.rawValue)
    }

    // Public API
    func setTint(_ color: UIColor) {
        tabBar.tintColor = color
    }

    fileprivate func setSelected(tab: CorpusTab) {
        if let i = items.first(where: { $0.accessibilityIdentifier == tab.rawValue }) {
            tabBar.selectedItem = i
        }
    }

    func setBrainBadge(visible: Bool) {
        badgeDot.isHidden = !visible
    }

    // Allow taps to fall through to the WebView anywhere outside the
    // tab bar itself and the brain. Otherwise this overlay view would
    // swallow touches on the transparent area between them.
    override func point(inside point: CGPoint, with event: UIEvent?) -> Bool {
        let tabFrame = tabBar.frame
        let brainFrame = brainGlass.frame
        return tabFrame.contains(point) || brainFrame.contains(point)
    }
}

// MARK: - Plugin

@objc(CorpusTabbarPlugin)
public class CorpusTabbarPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CorpusTabbarPlugin"
    public let jsName = "CorpusTabbar"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isSupported",  returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setVisible",   returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setSelected",  returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setTint",      returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setBadge",     returnType: CAPPluginReturnPromise)
    ]

    private weak var overlayRef: UIView?
    private var installAttempts = 0

    private var killSwitchOn: Bool {
        return UserDefaults.standard.bool(forKey: "corpus_disable_native_tabbar")
    }

    public override func load() {
        guard #available(iOS 26.0, *) else { return }
        if killSwitchOn {
            NSLog("[CorpusTabbar] kill switch on — skipping overlay install")
            return
        }
        DispatchQueue.main.async { [weak self] in self?.scheduleInstall() }
    }

    @available(iOS 26.0, *)
    private func scheduleInstall() {
        installAttempts += 1
        if tryInstallOverlay() { return }
        if installAttempts > 30 { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { [weak self] in
            self?.scheduleInstall()
        }
    }

    @available(iOS 26.0, *)
    @discardableResult
    private func tryInstallOverlay() -> Bool {
        guard
            let scene = UIApplication.shared.connectedScenes.first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene
                ?? UIApplication.shared.connectedScenes.first as? UIWindowScene,
            let window = scene.windows.first(where: { $0.isKeyWindow }) ?? scene.windows.first,
            let rootVC = window.rootViewController,
            rootVC.isViewLoaded
        else { return false }

        let host = rootVC.view!
        if overlayRef != nil { return true }

        let overlay = CorpusTabBarOverlay()
        overlay.plugin = self
        overlay.translatesAutoresizingMaskIntoConstraints = false
        host.addSubview(overlay)
        NSLayoutConstraint.activate([
            overlay.leadingAnchor.constraint(equalTo: host.leadingAnchor),
            overlay.trailingAnchor.constraint(equalTo: host.trailingAnchor),
            overlay.bottomAnchor.constraint(equalTo: host.safeAreaLayoutGuide.bottomAnchor, constant: -4),
            overlay.heightAnchor.constraint(equalToConstant: 64)
        ])
        self.overlayRef = overlay

        let totalHeight: Double = 64 + 8  // + small gap below
        notifyListeners("nativeTabBarReady", data: ["supported": true, "height": totalHeight])
        notifyListeners("nativeTabBarHeightChanged", data: ["height": totalHeight])
        return true
    }

    fileprivate func dispatch(tabId: String) {
        notifyListeners("tabSelected", data: ["tab": tabId])
    }

    @objc func isSupported(_ call: CAPPluginCall) {
        let supported: Bool
        if #available(iOS 26.0, *), !killSwitchOn { supported = true } else { supported = false }
        call.resolve([
            "supported": supported,
            "iosMajor": ProcessInfo.processInfo.operatingSystemVersion.majorVersion
        ])
    }

    @objc func setVisible(_ call: CAPPluginCall) {
        let visible = call.getBool("visible") ?? true
        DispatchQueue.main.async { [weak self] in
            self?.overlayRef?.isHidden = !visible
        }
        call.resolve()
    }

    @objc func setSelected(_ call: CAPPluginCall) {
        let tab = call.getString("tab") ?? ""
        guard let id = CorpusTab(rawValue: tab) else {
            call.reject("Unknown tab: \(tab)")
            return
        }
        DispatchQueue.main.async { [weak self] in
            if #available(iOS 26.0, *), let o = self?.overlayRef as? CorpusTabBarOverlay {
                if id != .brain { o.setSelected(tab: id) }
            }
        }
        call.resolve()
    }

    @objc func setTint(_ call: CAPPluginCall) {
        let colorStr = call.getString("color") ?? ""
        guard let color = CorpusTabbarPlugin.color(hex: colorStr) else {
            call.resolve()
            return
        }
        DispatchQueue.main.async { [weak self] in
            if #available(iOS 26.0, *), let o = self?.overlayRef as? CorpusTabBarOverlay {
                o.setTint(color)
            }
        }
        call.resolve()
    }

    @objc func setBadge(_ call: CAPPluginCall) {
        let tab = call.getString("tab") ?? ""
        let visible = call.getBool("visible") ?? false
        DispatchQueue.main.async { [weak self] in
            if #available(iOS 26.0, *), let o = self?.overlayRef as? CorpusTabBarOverlay, tab == "brain" {
                o.setBrainBadge(visible: visible)
            }
        }
        call.resolve()
    }

    private static func color(hex: String) -> UIColor? {
        var s = hex.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.hasPrefix("#") { s.removeFirst() }
        guard s.count == 6, let v = UInt32(s, radix: 16) else { return nil }
        let r = CGFloat((v >> 16) & 0xFF) / 255.0
        let g = CGFloat((v >>  8) & 0xFF) / 255.0
        let b = CGFloat( v        & 0xFF) / 255.0
        return UIColor(red: r, green: g, blue: b, alpha: 1)
    }
}
