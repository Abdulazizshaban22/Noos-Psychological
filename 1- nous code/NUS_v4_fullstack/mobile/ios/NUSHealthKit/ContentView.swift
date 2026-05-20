import SwiftUI

struct ContentView: View {
    @StateObject var hk = HealthKitManager()
    @State private var userId: String = "00000000-0000-0000-0000-000000000001"
    @State private var status: String = "-"

    var body: some View {
        VStack(spacing: 16) {
            Text("NUS — HealthKit Bridge").font(.title)
            Text("Auth: \(hk.authStatus.rawValue)")
            TextField("User UUID", text: $userId).textFieldStyle(.roundedBorder).padding(.horizontal)
            HStack {
                Button("طلب صلاحيات") {
                    hk.requestAuth()
                }
                Button("إرسال قراءة اليوم") {
                    Task {
                        do {
                            try await hk.sendToday(userId: userId)
                            status = "تم الإرسال"
                        } catch {
                            status = "خطأ: \(error.localizedDescription)"
                        }
                    }
                }
            }
            Text(status).foregroundColor(.secondary)
            Spacer()
        }.padding()
    }
}

#Preview {
    ContentView()
}
