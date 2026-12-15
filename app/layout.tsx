import "@fontsource-variable/inter/index.css";
import "./globals.css";
export const metadata = {
  title: "ShifaCare · Family Clinic",
  description: "Appointment assistant for ShifaCare Family Clinic, Islamabad.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
