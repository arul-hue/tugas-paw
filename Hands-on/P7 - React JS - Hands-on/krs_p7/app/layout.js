import "./globals.css";
import { KrsProvider } from "./KrsProvider";
import MenuAtas from "./MenuAtas";

export const metadata = { title: "KRS" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <KrsProvider>
          <MenuAtas />
          {children}
        </KrsProvider>
      </body>
    </html>
  );
}
