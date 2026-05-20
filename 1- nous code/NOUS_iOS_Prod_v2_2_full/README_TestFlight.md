# NOÛS iOS — TestFlight build (v2.2)

## 1) عدّل الإعدادات
- apps/user-mobile/app.config.ts
  - ios.bundleIdentifier = sa.nous.app  ← غيّرها
  - ios.associatedDomains = applinks:app.pilot.nous.sa
  - extra.eas.projectId = (من Expo)
- apps/user-mobile/eas.json
  - submit.ios.ascAppId = (App Store Connect ID)

## 2) جرّب محليًا
```bash
cd apps/user-mobile
npm install
npm run start
```

## 3) ابْنِ TestFlight
```bash
cd apps/user-mobile
eas build --platform ios --profile production
# اختياري: eas submit --platform ios
```

## 4) روابط شاملة (Universal Links)
ارفع ملف web/.well-known/apple-app-site-association إلى نطاقك (app.pilot.nous.sa).
