import { BeaconScanner } from "./src/components/BeaconScanner";
import { useImpressionQueue } from "./src/hooks/use-impression-queue";
import { HomeScreen } from "./src/screens/HomeScreen";

export default function App() {
  useImpressionQueue();
  return (
    <>
      <HomeScreen />
      <BeaconScanner />
    </>
  );
}
