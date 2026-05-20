
package com.nus.hrvbridge

import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.request.ReadRecordsRequest
import okhttp3.*
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class MainActivity : AppCompatActivity() {
    private lateinit var client: HealthConnectClient
    private val ok = OkHttpClient()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        client = HealthConnectClient.getOrCreate(this)
        val apiBase = "https://nus.example.com" // Android emulator → host
        findViewById<TextView>(R.id.apiBase).text = "API: $apiBase"

        val perms = setOf(
            HeartRateRecord::class,
            HeartRateVariabilityRmssdRecord::class
        ).map { PermissionController.createReadPermission(it) }.toSet()

        findViewById<Button>(R.id.btnAuth).setOnClickListener {
            PermissionController.createRequestPermissionResultContract()
            val launcher = registerForActivityResult(
                PermissionController.createRequestPermissionResultContract()
            ) { /* result ignored */ }
            launcher.launch(perms)
        }

        findViewById<Button>(R.id.btnSync).setOnClickListener {
            Thread {
                val now = System.currentTimeMillis()
                val tenHrs = now - TimeUnit.HOURS.toMillis(10)
                val hr = client.readRecords(
                    ReadRecordsRequest(HeartRateRecord::class, timeRangeFilter = androidx.health.connect.client.time.TimeRangeFilter.between(tenHrs, now))
                ).records.lastOrNull()?.samples?.lastOrNull()?.beatsPerMinute?.toInt()

                val hrv = client.readRecords(
                    ReadRecordsRequest(HeartRateVariabilityRmssdRecord::class, timeRangeFilter = androidx.health.connect.client.time.TimeRangeFilter.between(tenHrs, now))
                ).records.lastOrNull()?.rmssdMillis?.toInt()

                runOnUiThread {
                    findViewById<TextView>(R.id.txtLast).text = "Last: HR=${hr ?: -1}, HRV=${hrv ?: -1}"
                }

                val json = JSONObject()
                json.put("hr", hr ?: 0)
                json.put("hrv", hrv ?: 0)
                json.put("source", "HealthConnect")

                val req = Request.Builder()
                    .url("$apiBase/api/hrv/ingest")
                    .post(RequestBody.create(MediaType.parse("application/json"), json.toString()))
                    .build()
                try { ok.newCall(req).execute().close() } catch (_: Exception) {}
            }.start()
        }
    }
}
