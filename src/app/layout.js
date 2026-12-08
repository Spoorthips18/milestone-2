
import "./globals.css";

export const metadata = {
  title: "BuildTrack AI",
  description: "Smart Construction Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
