import "./globals.css";
export const metadata={title:"NOÛS Support",description:"لوحة خدمة العملاء"};
export default function Root({children}:{children:React.ReactNode}){
  return <html lang="ar" dir="rtl"><body className="bg-slate-950 text-white">{children}</body></html>
}
