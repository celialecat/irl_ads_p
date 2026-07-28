import "./globals.css";
export const metadata = {
  title: "Beaconly — IRL growth, made measurable",
  description: "Contextual offers for the real world.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
