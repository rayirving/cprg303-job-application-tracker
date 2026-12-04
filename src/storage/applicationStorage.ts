import AsyncStorage from "@react-native-async-storage/async-storage";
import { Application } from "../schemas/applicationSchema";

const STORAGE_KEY = "applications";

export async function loadApplications(): Promise<Application[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === null) return []; // first launch, nothing stored yet
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Could not load applications", error);
    return []; // corrupt or unreadable data, so start empty instead of crashing
  }
}

export async function saveApplications(applications: Application[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  } catch (error) {
    console.warn("Could not save applications", error);
  }
}