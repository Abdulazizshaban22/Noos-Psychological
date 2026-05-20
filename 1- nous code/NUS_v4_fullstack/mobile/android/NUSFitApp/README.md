# NUSFitApp (Android Kotlin Starter)

- Requests Google Fit permissions (Activity, Heart Rate, Sleep).
- Reads today's steps/HR and POSTs to NUS `/api/wearables/ingest`.

## Setup
1. Open this folder in Android Studio (Gradle project).
2. Replace `com.example.nusfit` with your package.
3. Add your SHA and OAuth client in Google Cloud Console; enable Fitness API.
4. Update `BASE_URL` in `MainActivity.kt` if needed.
