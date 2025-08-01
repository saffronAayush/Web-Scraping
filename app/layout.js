import "./globals.css";

export const metadata = {
  title: "Apify Actor Manager",
  description: "Execute your Apify actors with ease",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
