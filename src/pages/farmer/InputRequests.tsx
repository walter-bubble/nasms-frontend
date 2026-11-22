import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Search, Send } from "lucide-react";
import { api, parseError, type Product } from "../../api";
import { inputCls, btnCls, KES } from "../../ui";
export default function InputRequests() {
  const [search, setSearch] = useState("");
  const [qty, setQty] = useState<Record<number, string>>({});
  const cat = useQuery({ queryKey: ["catalogue", search], queryFn: async () => (await api.get<Product[]>("/api/farmer/input-catalogue", { params: { search: search || undefined } })).data });
  const chosen = (cat.data ?? []).filter((p) => Number(qty[p.id]) > 0);
  const send = useMutation({
    mutationFn: () => api.post("/api/farmer/input-requests", { items: chosen.map((p) => ({ agrovetProductId: p.id, quantity: Number(qty[p.id]), preferredAgrovetId: p.agrovetId })) }),
    onSuccess: () => setQty({}),
  });
  return (
    <section className="space-y-6">
      <div><h1 className="font-serif text-3xl text-olive">Request farm inputs</h1><p>Choose products and quantities. The Ministry reviews your request and forwards it to the agrovets.</p></div>
      <div className="relative max-w-md"><Search className="absolute left-3 top-2.5 text-olive/60" size={18} /><input className={`${inputCls} pl-10`} placeholder="Search products" aria-label="Search products" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      {send.isSuccess && <p role="status" className="rounded-lg bg-sage p-3">Request submitted. The Ministry will review it.</p>}
      {send.isError && <p role="alert" className="rounded-lg bg-terrabg text-terra p-3">{parseError(send.error).message}</p>}
      {cat.isLoading && <p>Loading…</p>}
      {cat.isError && <p role="alert" className="text-terra">{parseError(cat.error).message}</p>}
      {cat.data?.length === 0 && <p>No products match your search.</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cat.data?.map((p) => (
          <div key={p.id} className="rounded-xl border border-line bg-white p-4">
            <p className="font-medium">{p.productName}</p>
            <p className="text-sm">{p.brand} · {p.agrovetName}</p>
            <p className="tabular-nums text-forest">{KES.format(p.price)} / {p.unit}</p>
            <p className="text-sm tabular-nums mb-2">{p.quantityAvailable} {p.unit} available</p>
            <label className="text-sm">Quantity<input className={inputCls} type="number" min="0" step="any" max={p.quantityAvailable} value={qty[p.id] ?? ""} onChange={(e) => setQty({ ...qty, [p.id]: e.target.value })} /></label>
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 bg-canvas/95 border-t border-line py-3 flex items-center justify-between">
        <p className="tabular-nums">{chosen.length} product{chosen.length === 1 ? "" : "s"} selected</p>
        <button disabled={!chosen.length || send.isPending} onClick={() => send.mutate()} className={`${btnCls} flex items-center gap-2`}><Send size={16} />Submit request</button>
      </div>
    </section>
  );
}
