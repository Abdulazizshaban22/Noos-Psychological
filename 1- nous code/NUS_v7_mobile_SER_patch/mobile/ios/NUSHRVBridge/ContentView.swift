
import SwiftUI
import HealthKit

struct ContentView: View {
    @StateObject private var hk = HealthKitBridge()
    @State private var apiBase: String = (Bundle.main.object(forInfoDictionaryKey: "API_BASE") as? String) ?? "http://localhost"

    var body: some View {
        VStack(spacing: 16){
            Text("NUS HRV Bridge — iOS").font(.title2).bold()
            Text("API: \(apiBase)").font(.footnote).foregroundColor(.secondary)
            Button("Authorize HealthKit") { hk.requestAuthorization() }
            Button("Sync Now (HR + HRV)") {
                hk.fetchLatest { hr, hrv in
                    send(hr: hr, hrv: hrv)
                }
            }
            if let last = hk.last { Text("Last: HR=\(last.hr) HRV(SDNN)=\(last.hrv)") }
        }.padding()
    }

    func send(hr: Int?, hrv: Int?) {
        guard let url = URL(string: apiBase + "/api/hrv/ingest") else { return }
        let body: [String:Any] = ["hr": hr ?? 0, "hrv": hrv ?? 0, "source":"HealthKit"]
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.addValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = try? JSONSerialization.data(withJSONObject: body, options: [])
        URLSession.shared.dataTask(with: req) { _,_,_ in }.resume()
    }
}

final class HealthKitBridge: ObservableObject {
    private let store = HKHealthStore()
    @Published var last: (hr:Int, hrv:Int)? = nil

    func requestAuthorization() {
        guard HKHealthStore.isHealthDataAvailable() else { return }
        let types: Set<HKObjectType> = [
            HKObjectType.quantityType(forIdentifier: .heartRate)!,
            HKObjectType.quantityType(forIdentifier: .heartRateVariabilitySDNN)!
        ]
        store.requestAuthorization(toShare: [], read: types) { _,_ in }
    }

    func fetchLatest(completion: @escaping (Int?, Int?)->Void) {
        let hrType = HKQuantityType.quantityType(forIdentifier: .heartRate)!
        let hrvType = HKQuantityType.quantityType(forIdentifier: .heartRateVariabilitySDNN)!

        let q1 = HKSampleQuery(sampleType: hrType, predicate: nil, limit: 1, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)]) { _, samples, _ in
            let hr = (samples?.first as? HKQuantitySample)?.quantity.doubleValue(for: .init(from: "count/min"))
            let hrInt = hr != nil ? Int(hr!) : nil

            let q2 = HKSampleQuery(sampleType: hrvType, predicate: nil, limit: 1, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)]) { _, samples2, _ in
                let hrv = (samples2?.first as? HKQuantitySample)?.quantity.doubleValue(for: .init(from: "ms"))
                let hrvInt = hrv != nil ? Int(hrv!) : nil
                DispatchQueue.main.async {
                    if let hi = hrInt, let vi = hrvInt { self.last = (hi, vi) }
                    completion(hrInt, hrvInt)
                }
            }
            self.store.execute(q2)
        }
        store.execute(q1)
    }
}
