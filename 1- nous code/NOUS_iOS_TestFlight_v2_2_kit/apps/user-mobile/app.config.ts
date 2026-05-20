export default {
  name: "NOÛS — User",
  slug: "nous-user",
  scheme: "nous",
  version: "2.2.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  splash: { image: "./assets/splash.png", resizeMode: "contain", backgroundColor: "#0b0b0f" },
  ios: {
    bundleIdentifier: "sa.nous.app",
    infoPlist: {
      NSCameraUsageDescription: "نحتاج الكاميرا للمكالمات المرئية في الجلسات.",
      NSMicrophoneUsageDescription: "نحتاج الميكروفون للمكالمات الصوتية في الجلسات."
    },
    associatedDomains: ["applinks:app.pilot.nous.sa"]
  },
  plugins: ["expo-router", "expo-notifications"],
  extra: { apiBase: "https://api.pilot.nous.sa", webRoomBase: "https://app.pilot.nous.sa/room" }
};
