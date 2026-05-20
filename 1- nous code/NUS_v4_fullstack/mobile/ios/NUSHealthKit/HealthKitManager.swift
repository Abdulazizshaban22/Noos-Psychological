import Foundation
import HealthKit

@MainActor
final class HealthKitManager: ObservableObject {
    enum Auth: String { case unknown, sharingDenied, sharingAuthorized }
    @Published var authStatus: Auth = .unknown
    private let healthStore = HKHealthStore()
    private let BASE_URL = URL(string: "http://localhost")! // Nginx gateway

    func requestAuth() {
        if HKHealthStore.isHealthDataAvailable() == false {
            self.authStatus = .sharingDenied
            return
        }
        let toRead: Set = [
            HKObjectType.quantityType(forIdentifier: .heartRate)!,
            HKObjectType.quantityType(forIdentifier: .heartRateVariabilitySDNN)!,
            HKObjectType.categoryType(forIdentifier: .sleepAnalysis)!,
            HKObjectType.quantityType(forIdentifier: .stepCount)!
        ]
        healthStore.requestAuthorization(toShare: nil, read: toRead) { ok, _ in
            DispatchQueue.main.async {
                self.authStatus = ok ? .sharingAuthorized : .sharingDenied
            }
        }
    }

    func sendToday(userId: String) async throws {
        let today = Calendar.current.startOfDay(for: Date())
        let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: today)!

        let steps = try await sumQuantity(.stepCount, unit: HKUnit.count(), from: today, to: tomorrow)
        let hrAvg = try await avgQuantity(.heartRate, unit: HKUnit.count().unitDivided(by: .minute()), from: today, to: tomorrow)
        let hrv = try await avgQuantity(.heartRateVariabilitySDNN, unit: HKUnit.secondUnit(with: .milli), from: today, to: tomorrow)
        let sleepMins = try await sleepMinutes(from: today, to: tomorrow)

        let payload: [String: Any] = [
            "user_id": userId,
            "date": ISO8601DateFormatter().string(from: today),
            "source": "healthkit",
            "steps": steps,
            "heart_rate_avg": hrAvg,
            "hrv_ms": hrv,
            "sleep_minutes": sleepMins,
            "sleep_quality": nil
        ]
        var req = URLRequest(url: BASE_URL.appending(path: "/api/wearables/ingest"))
        req.httpMethod = "POST"
        req.addValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = try JSONSerialization.data(withJSONObject: payload)
        let (_, resp) = try await URLSession.shared.data(for: req)
        guard let http = resp as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            throw NSError(domain: "NUS", code: -1, userInfo: [NSLocalizedDescriptionKey:"Server error"])
        }
    }

    private func sumQuantity(_ id: HKQuantityTypeIdentifier, unit: HKUnit, from: Date, to: Date) async throws -> Int {
        let type = HKQuantityType.quantityType(forIdentifier: id)!
        let pred = HKQuery.predicateForSamples(withStart: from, end: to, options: [])
        let query = HKStatisticsQuery(quantityType: type, quantitySamplePredicate: pred, options: .cumulativeSum) { _, stats, _ in
            let v = stats?.sumQuantity()?.doubleValue(for: unit) ?? 0
            Continuation.resume(Int(v))
        }
        return try await withCheckedThrowingContinuation { (c: CheckedContinuation<Int, Error>) in
            Continuation = c
            healthStore.execute(query)
        }
    }
    private var Continuation: CheckedContinuation<Int, Error>!

    private func avgQuantity(_ id: HKQuantityTypeIdentifier, unit: HKUnit, from: Date, to: Date) async throws -> Double {
        let type = HKQuantityType.quantityType(forIdentifier: id)!
        let pred = HKQuery.predicateForSamples(withStart: from, end: to, options: [])
        let query = HKStatisticsQuery(quantityType: type, quantitySamplePredicate: pred, options: .discreteAverage) { _, stats, _ in
            let v = stats?.averageQuantity()?.doubleValue(for: unit) ?? 0
            ContinuationD.resume(v)
        }
        return try await withCheckedThrowingContinuation { (c: CheckedContinuation<Double, Error>) in
            ContinuationD = c
            healthStore.execute(query)
        }
    }
    private var ContinuationD: CheckedContinuation<Double, Error>!

    private func sleepMinutes(from: Date, to: Date) async throws -> Int {
        let type = HKCategoryType.categoryType(forIdentifier: .sleepAnalysis)!
        let pred = HKQuery.predicateForSamples(withStart: from, end: to, options: [])
        let descriptor = HKSampleQueryDescriptor(predicates: [.categorySample(type: type, predicate: pred)], sortDescriptors: [])
        let results = try await descriptor.result(for: healthStore)
        var total: Double = 0
        for case let sample as HKCategorySample in results {
            if sample.value == HKCategoryValueSleepAnalysis.asleepUnspecified.rawValue ||
               sample.value == HKCategoryValueSleepAnalysis.asleepCore.rawValue ||
               sample.value == HKCategoryValueSleepAnalysis.asleepDeep.rawValue ||
               sample.value == HKCategoryValueSleepAnalysis.asleepREM.rawValue {
                total += sample.endDate.timeIntervalSince(sample.startDate) / 60.0
            }
        }
        return Int(total)
    }
}
