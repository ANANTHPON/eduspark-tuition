import "./globals.css";

export const metadata = {
  title: "EduSpark | Online Tuition & Motivation Classes",
  description: "Live interactive online tuition, coding mentorship, and motivational workshops."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased selection:bg-indigo-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
