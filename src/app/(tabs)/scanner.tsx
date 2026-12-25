import { Redirect } from 'expo-router';

/** L'onglet ouvre directement /scan : cet écran ne sert que de repli. */
export default function ScannerTab() {
  return <Redirect href="/scan" />;
}
