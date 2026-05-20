package com.example.nusfit

import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.fitness.FitnessOptions
import com.google.android.gms.fitness.data.DataType
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.time.LocalDate
import java.time.format.DateTimeFormatter

class MainActivity : AppCompatActivity() {
    private val RC_FIT = 1001
    private val client = OkHttpClient()
    private val BASE_URL = "http://10.0.2.2" // emulator -> host

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val userId = findViewById<EditText>(R.id.userId)
        val status = findViewById<TextView>(R.id.status)
        findViewById<Button>(R.id.btnAuth).setOnClickListener {
            val fitnessOptions = FitnessOptions.builder()
                .addDataType(DataType.TYPE_STEP_COUNT_DELTA, FitnessOptions.ACCESS_READ)
                .addDataType(DataType.TYPE_HEART_RATE_BPM, FitnessOptions.ACCESS_READ)
                .addDataType(DataType.TYPE_SLEEP_SEGMENT, FitnessOptions.ACCESS_READ)
                .build()
            val account = GoogleSignIn.getAccountForExtension(this, fitnessOptions)
            if (!GoogleSignIn.hasPermissions(account, fitnessOptions)) {
                GoogleSignIn.requestPermissions(this, RC_FIT, account, fitnessOptions)
            } else {
                status.text = "Authorized"
            }
        }
        findViewById<Button>(R.id.btnSend).setOnClickListener {
            val uid = userId.text.toString().ifBlank { "00000000-0000-0000-0000-000000000001" }
            // NOTE: For brevity we skip actual Fit read; this starter focuses on wiring the POST.
            val todayISO = LocalDate.now().format(DateTimeFormatter.ISO_DATE)
            val payload = JSONObject()
                .put("user_id", uid)
                .put("date", todayISO)
                .put("source", "googlefit")
                .put("steps", 4500)
                .put("heart_rate_avg", 72.0)
                .put("hrv_ms", 35.0)
                .put("sleep_minutes", 420)
                .toString()
            val req = Request.Builder()
                .url("$BASE_URL/api/wearables/ingest")
                .post(payload.toRequestBody("application/json".toMediaType()))
                .build()
            Thread {
                try {
                    client.newCall(req).execute().use { resp ->
                        runOnUiThread { status.text = "Server: ${'$'}{resp.code}" }
                    }
                } catch (e: Exception) {
                    runOnUiThread { status.text = "Error: ${'$'}{e.message}" }
                }
            }.start()
        }
    }
}
