import { Navigate, NavLink, Outlet, Route, Routes } from "react-router-dom";
import { LogOut, Sprout, Landmark, Store, LayoutDashboard, Smartphone, ClipboardList, Package, Wheat, CalendarRange, Truck, BarChart3, Users, UserRound, Banknote, Boxes } from "lucide-react";
import { useAuth } from "./auth";
import { HOME, type Role } from "./api";
import { Footer } from "./ui";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AgrovetApply from "./pages/AgrovetApply";
import AgrovetApprovals from "./pages/admin/AgrovetApprovals";
import Dashboard from "./pages/farmer/Dashboard";
import MyLoans from "./pages/farmer/MyLoans";
import InputRequests from "./pages/farmer/InputRequests";
import InputRequestsAdmin from "./pages/admin/InputRequestsAdmin";
import Packages from "./pages/farmer/Packages";
import Marketplace from "./pages/farmer/Marketplace";
import Repay from "./pages/farmer/Repay";
import ProduceOrders from "./pages/farmer/ProduceOrders";
import AgrovetDashboard from "./pages/agrovet/Dashboard";
import AgrovetProducts from "./pages/agrovet/Products";
import AgrovetOrders from "./pages/agrovet/Orders";
import Analytics from "./pages/admin/Analytics";
import Agrovets from "./pages/admin/Agrovets";
import Farmers from "./pages/admin/Farmers";
import LoansAdmin from "./pages/admin/LoansAdmin";
import AllProducts from "./pages/admin/AllProducts";
import Profile from "./pages/farmer/Profile";
import Seasons from "./pages/admin/Seasons";
import PackagesAdmin from "./pages/admin/Packages";
function Guard({ role }: { role: Role }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === role ? <Shell /> : <Navigate to={HOME[user.role]} replace />;
}
function Shell() {
  const { user, signOut } = useAuth();
  const links = user!.role === "ADMIN" ? [{ to: "/admin/analytics", label: "Analytics", Icon: BarChart3 }, { to: "/admin/approvals", label: "Agrovet approvals", Icon: Store }, { to: "/admin/agrovets", label: "Approved agrovets", Icon: Users }, { to: "/admin/requests", label: "Input requests", Icon: ClipboardList }, { to: "/admin/farmers", label: "Farmers", Icon: UserRound }, { to: "/admin/loans", label: "All loans", Icon: Banknote }, { to: "/admin/products", label: "Agrovet products", Icon: Boxes }, { to: "/admin/seasons", label: "Seasons", Icon: CalendarRange }, { to: "/admin/packages", label: "Loan packages", Icon: Package }]
    : user!.role === "FARMER" ? [{ to: "/farmer/dashboard", label: "Dashboard", Icon: LayoutDashboard }, { to: "/farmer/loans", label: "My loans", Icon: Landmark }, { to: "/farmer/packages", label: "Loan packages", Icon: Package }, { to: "/farmer/inputs", label: "Input requests", Icon: ClipboardList }, { to: "/farmer/repay", label: "Repay loan", Icon: Smartphone }, { to: "/farmer/marketplace", label: "Marketplace", Icon: Wheat }, { to: "/farmer/produce", label: "Produce orders", Icon: Truck }, { to: "/farmer/profile", label: "My profile", Icon: UserRound }] : [{ to: "/agrovet/dashboard", label: "Dashboard", Icon: LayoutDashboard }, { to: "/agrovet/products", label: "My products", Icon: Package }, { to: "/agrovet/orders", label: "Orders", Icon: ClipboardList }];
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 md:grid md:grid-cols-[16rem_1fr]">
        <aside className="bg-sand border-r border-line p-5 flex md:flex-col gap-6 items-center md:items-stretch">
          <div className="flex items-center gap-2 font-serif text-xl text-olive"><Sprout className="text-forest" /> NASMS</div>
          <nav className="flex md:flex-col gap-1 flex-1">{links.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-2 rounded-full px-4 py-2 ${isActive ? "bg-olive text-canvas" : "hover:bg-sage"}`}><Icon size={18} />{label}</NavLink>))}</nav>
          {user!.role === "FARMER" && <NavLink to="/farmer/repay" className="hidden md:block rounded-2xl bg-olive text-canvas p-4"><Smartphone className="text-gold mb-1" size={18} /><p className="font-medium">Instant M-Pesa repay</p><p className="text-sm text-[#BDD3C5]">Pay a loan from your phone.</p></NavLink>}
          <div className="hidden md:block border-t border-line pt-3"><p className="font-medium">{user!.userName}</p><p className="text-sm break-all">{user!.emailAddress}</p></div>
          <button onClick={signOut} className="flex items-center gap-2 rounded-full px-4 py-2 hover:bg-sage"><LogOut size={18} />Sign out</button>
        </aside>
        <main className="p-6 md:p-10"><Outlet /></main>
      </div>
      <Footer />
    </div>
  );
}
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/agrovets/apply" element={<AgrovetApply />} />
      <Route element={<Guard role="ADMIN" />}><Route path="/admin/approvals" element={<AgrovetApprovals />} /><Route path="/admin/analytics" element={<Analytics />} /><Route path="/admin/agrovets" element={<Agrovets />} /><Route path="/admin/requests" element={<InputRequestsAdmin />} /><Route path="/admin/seasons" element={<Seasons />} /><Route path="/admin/farmers" element={<Farmers />} /><Route path="/admin/loans" element={<LoansAdmin />} /><Route path="/admin/products" element={<AllProducts />} /><Route path="/admin/packages" element={<PackagesAdmin />} /></Route>
      <Route element={<Guard role="FARMER" />}><Route path="/farmer/dashboard" element={<Dashboard />} /><Route path="/farmer/loans" element={<MyLoans />} /><Route path="/farmer/inputs" element={<InputRequests />} /><Route path="/farmer/packages" element={<Packages />} /><Route path="/farmer/marketplace" element={<Marketplace />} /><Route path="/farmer/repay" element={<Repay />} /><Route path="/farmer/produce" element={<ProduceOrders />} /><Route path="/farmer/profile" element={<Profile />} /></Route>
      <Route element={<Guard role="AGROVET" />}><Route path="/agrovet/dashboard" element={<AgrovetDashboard />} /><Route path="/agrovet/products" element={<AgrovetProducts />} /><Route path="/agrovet/orders" element={<AgrovetOrders />} /></Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
