import { Link, Navigate } from "react-router-dom";
import { Landmark, Store, Wheat } from "lucide-react";
import { useAuth } from "../auth";
import { HOME } from "../api";
import { Footer, btnCls } from "../ui";
export default function Home() {
  const { user, loading } = useAuth();
  if (user) return <Navigate to={HOME[user.role]} replace />;
  const services = [[Landmark, "Government seasonal loans", "Finance your planting season and repay on harvest, including by M-Pesa."], [Store, "Verified agrovet inputs", "Request seeds, fertiliser and feed from approved agrovets."], [Wheat, "Harvest marketplace", "List your produce and sell to buyers across the country."]] as const;
  return (
    <div className="min-h-screen flex flex-col">
      <header className="mx-auto w-full max-w-6xl flex items-center justify-between p-5"><p className="font-serif text-xl text-olive">NASMS</p><Link to="/login" className="underline">Sign in</Link></header>
      <main className="mx-auto w-full max-w-6xl px-5 py-12 flex-1">
        <p className="text-leaf mb-3">Ministry of Agriculture &amp; Livestock Development</p>
        <h1 className="font-serif text-4xl sm:text-6xl text-olive max-w-3xl leading-tight">Support for every Kenyan farmer, season after season.</h1>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/login" className={btnCls}>Sign in</Link>
          <Link to="/register" className="rounded-lg border border-olive px-4 py-2 font-medium">Register as farmer</Link>
          <Link to="/agrovets/apply" className="rounded-lg border border-olive px-4 py-2 font-medium">Apply as agrovet</Link>
        </div>
        {loading && <p className="mt-4 text-sm">Checking your session…</p>}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {services.map(([Icon, t, d]) => <div key={t} className="rounded-2xl bg-sand border border-line p-6"><Icon className="text-forest mb-3" /><h2 className="font-serif text-xl text-olive mb-1">{t}</h2><p>{d}</p></div>)}
        </div>
      </main>
      <Footer />
    </div>
  );
}
