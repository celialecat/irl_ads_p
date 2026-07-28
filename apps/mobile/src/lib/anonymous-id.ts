import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_KEY = "beaconly-anonymous-id";

export async function getAnonymousId() {
  const existing = await AsyncStorage.getItem(USER_KEY);
  if (existing) return existing;
  const id = `anon-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await AsyncStorage.setItem(USER_KEY, id);
  return id;
}
