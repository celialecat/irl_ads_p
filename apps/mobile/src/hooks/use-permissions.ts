import { useCallback, useState } from "react";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

export function usePermissions() {
  const [locationGranted, setLocationGranted] = useState(false);
  const [notificationsGranted, setNotificationsGranted] = useState(false);
  const [loading, setLoading] = useState(false);
  const requestLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocationGranted(status === "granted");
    return status === "granted";
  }, []);
  const requestNotifications = useCallback(async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    setNotificationsGranted(status === "granted");
    return status === "granted";
  }, []);
  const requestAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([requestLocation(), requestNotifications()]);
    setLoading(false);
  }, [requestLocation, requestNotifications]);
  return {
    locationGranted,
    notificationsGranted,
    loading,
    requestLocation,
    requestNotifications,
    requestAll,
  };
}
