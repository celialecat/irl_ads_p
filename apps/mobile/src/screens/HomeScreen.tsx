import { useEffect } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { usePermissions } from "../hooks/use-permissions";

export function HomeScreen() {
  const {
    locationGranted,
    notificationsGranted,
    loading,
    requestLocation,
    requestNotifications,
    requestAll,
  } = usePermissions();
  useEffect(() => {
    void requestAll();
  }, [requestAll]);
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.wrap}>
        <Text style={styles.logo}>
          beacon<Text style={styles.coral}>ly</Text>
        </Text>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>MODE SIMULATION</Text>
          <Text style={styles.title}>Les bonnes offres, au bon moment.</Text>
          <Text style={styles.body}>
            Nous utilisons votre position pour détecter les boutiques partenaires et vous proposer
            une offre utile, jamais intrusive.
          </Text>
          <PermissionRow
            label="Localisation"
            description="Détecter les boutiques à proximité"
            granted={locationGranted}
            onPress={() => void requestLocation()}
          />
          <PermissionRow
            label="Notifications"
            description="Vous prévenir lorsqu'une offre est disponible"
            granted={notificationsGranted}
            onPress={() => void requestNotifications()}
          />
          <View style={styles.future}>
            <Text style={styles.futureTitle}>Bluetooth bientôt disponible</Text>
            <Text style={styles.futureBody}>
              Le scan BLE réel remplacera la simulation lorsque les beacons seront déployés.
            </Text>
          </View>
          <Pressable style={styles.button} onPress={() => void requestAll()}>
            <Text style={styles.buttonText}>
              {loading ? "Activation..." : "Réactiver les permissions"}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.status}>● Écoute des signaux simulés à proximité</Text>
      </View>
    </SafeAreaView>
  );
}

function PermissionRow({
  label,
  description,
  granted,
  onPress,
}: {
  label: string;
  description: string;
  granted: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.permission} onPress={onPress}>
      <View>
        <Text style={styles.permissionTitle}>{label}</Text>
        <Text style={styles.permissionDescription}>{description}</Text>
      </View>
      <Text style={styles.permissionStatus}>{granted ? "Activé" : "Autoriser"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#111827" },
  wrap: { flex: 1, padding: 24 },
  logo: { color: "white", fontSize: 24, fontWeight: "700", marginTop: 18 },
  coral: { color: "#ff8066" },
  hero: { backgroundColor: "#b8f5d1", borderRadius: 28, padding: 25, marginTop: 48 },
  eyebrow: { color: "#426052", fontSize: 12, fontWeight: "700", letterSpacing: 2 },
  title: { color: "#111827", fontSize: 31, fontWeight: "700", marginTop: 23 },
  body: { color: "#42534b", fontSize: 15, lineHeight: 22, marginTop: 14 },
  permission: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,.5)",
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    padding: 14,
  },
  permissionTitle: { color: "#111827", fontSize: 14, fontWeight: "700" },
  permissionDescription: { color: "#52645a", fontSize: 11, marginTop: 3 },
  permissionStatus: { color: "#111827", fontSize: 12, fontWeight: "700" },
  future: { borderLeftColor: "#ff8066", borderLeftWidth: 3, marginTop: 20, paddingLeft: 12 },
  futureTitle: { color: "#111827", fontSize: 12, fontWeight: "700" },
  futureBody: { color: "#52645a", fontSize: 11, lineHeight: 16, marginTop: 3 },
  button: { backgroundColor: "#111827", borderRadius: 14, marginTop: 22, padding: 15 },
  buttonText: { color: "white", fontWeight: "700", textAlign: "center" },
  status: { color: "#b8f5d1", fontSize: 13, marginTop: 25, textAlign: "center" },
});
