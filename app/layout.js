import { Manrope } from "next/font/google";
import "./globals.css";
import { Hydrate, Header, AuthModal, Toast } from "../components/ui";

const font = Manrope({ subsets: ["latin", "cyrillic"] });
export const metadata = { title: "SCAM — небольшая соцсеть" };

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body className={font.className}>
        <Hydrate />
        <Header />
        <main className="container">{children}</main>
        <AuthModal />
        <Toast />
      </body>
    </html>
  );
}
