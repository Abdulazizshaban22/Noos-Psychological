# NUSHealthKit (iOS SwiftUI Starter)

### What it does
- Requests HealthKit permissions (heartRate, heartRateVariabilitySDNN, sleepAnalysis, stepCount).
- Fetches today's metrics and POSTs to NUS `/api/wearables/ingest`.

### How to use
1. Create a new **iOS App (SwiftUI)** project in Xcode named `NUSHealthKit`.
2. Replace the generated files with the ones here, or add these files to your project.
3. In `Info.plist`, add:
   - `NSHealthShareUsageDescription` = "This app reads health metrics to improve well-being."
4. Run your NUS stack locally and update `BASE_URL` in `HealthKitManager.swift` if needed.
