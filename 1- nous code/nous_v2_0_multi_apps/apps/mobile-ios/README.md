# NOÛS — iOS App (Expo React Native)

## Run (local dev)
```bash
cd apps/mobile-ios
npm install
npm run start
# then 'i' to run on iOS Simulator (needs Xcode)
```

The app expects the backend services running locally:
- Auth: http://localhost:4001
- Sessions: http://localhost:4002
- Journals: http://localhost:4004
- Insights: http://localhost:8000
- Web Room (RTC): http://localhost:3000/room/{id}
Configure these in `app.json` (`extra.apiBase` / `extra.webRoomBase`) for remote deployments.
