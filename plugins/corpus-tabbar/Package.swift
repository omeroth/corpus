// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CorpusTabbar",
    platforms: [.iOS(.v17)],
    products: [
        .library(
            name: "CorpusTabbar",
            targets: ["CorpusTabbarPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", exact: "8.4.1")
    ],
    targets: [
        .target(
            name: "CorpusTabbarPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm")
            ],
            path: "ios/Sources/CorpusTabbarPlugin")
    ]
)
