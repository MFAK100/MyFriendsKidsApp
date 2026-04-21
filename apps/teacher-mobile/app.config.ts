import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "MyFriendsKids Ogretmen",
  slug: "my-friends-kids-teacher",
  scheme: "myfriendskids-teacher",
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "light",
  splash: {
    backgroundColor: "#F6F4EF"
  },
  android: {
    package: "com.myfriendskids.teacher"
  },
  plugins: ["expo-router", "expo-notifications"],
  experiments: {
    typedRoutes: true
  },
  extra: {
    eas: {
      projectId:
        process.env.EXPO_PUBLIC_TEACHER_EAS_PROJECT_ID ??
        process.env.EXPO_PUBLIC_EAS_PROJECT_ID
    }
  }
};

export default config;
