import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "MyFriendsKids Veli",
  slug: "my-friends-kids-parent",
  scheme: "myfriendskids-parent",
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "light",
  splash: {
    backgroundColor: "#F6F4EF"
  },
  ios: {
    supportsTablet: true
  },
  android: {
    package: "com.myfriendskids.parent"
  },
  plugins: ["expo-router", "expo-notifications"],
  experiments: {
    typedRoutes: true
  },
  extra: {
    eas: {
      projectId:
        process.env.EXPO_PUBLIC_PARENT_EAS_PROJECT_ID ??
        process.env.EXPO_PUBLIC_EAS_PROJECT_ID
    }
  }
};

export default config;
