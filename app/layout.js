import "./globals.css";
import PwaRegister from "./pwa-register";

export const metadata = {
  title: "VerhaalBeeld AI",
  description: "Maak van boekpagina's een interactief voorleesboek met AI-illustraties.",
  applicationName: "VerhaalBeeld AI",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "VerhaalBeeld",
    statusBarStyle: "default"
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  }
};

export const viewport = {
  themeColor: "#7757d7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
