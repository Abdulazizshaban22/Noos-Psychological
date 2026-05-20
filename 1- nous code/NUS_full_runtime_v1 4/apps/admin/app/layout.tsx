export default function RootLayout({children}:{children:React.ReactNode}) {
  return (<html lang="ar" dir="rtl"><body style={{fontFamily:'system-ui'}}>{children}</body></html>);
}