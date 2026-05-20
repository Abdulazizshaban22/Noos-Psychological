import "./globals.css";
export const metadata={title:"NOÛS Therapist",description:"لوحة المعالجين"};
export default function Root({children}:{children:React.ReactNode}){
  return <html lang="ar" dir="rtl"><body className="bg-zinc-950 text-white">{children}</body></html>
}
