import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, parseError, type MarketProduct } from "../../api";
import { Badge, KES, btnCls, inputCls } from "../../ui";
const schema = z.object({ productName: z.string().min(2, "Required"), description: z.string().min(3, "Required"), price: z.coerce.number().min(0.01, "Must be above 0"), quantityAvailable: z.coerce.number().min(0.001, "Must be above 0") });
type F = z.infer<typeof schema>;
export default function Marketplace() {
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [editing, setEditing] = useState<number | null>(null);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["market", tab], queryFn: async () => (await api.get<MarketProduct[]>(tab === "all" ? "/api/marketplace/products" : "/api/marketplace/products/mine")).data });
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema) });
  const refresh = () => qc.invalidateQueries({ queryKey: ["market"] });
  const save = useMutation({
    mutationFn: (v: F) => (editing ? api.put(`/api/marketplace/products/${editing}`, v) : api.post("/api/marketplace/products", v)),
    onSuccess: () => { reset({ productName: "", description: "", price: undefined, quantityAvailable: undefined }); setEditing(null); refresh(); },
    onError: (e) => Object.entries(parseError(e).fields).forEach(([k, m]) => setError(k as keyof F, { message: m })),
  });
  const del = useMutation({ mutationFn: (id: number) => api.delete(`/api/marketplace/products/${id}`), onSuccess: refresh });
  const err = save.error ?? del.error;
  const field = (k: keyof F, l: string, t = "text") => <label className="block">{l}<input className={inputCls} type={t} step="any" {...register(k)} />{errors[k] && <span className="text-terra text-sm">{errors[k]!.message}</span>}</label>;
  return (
    <section className="space-y-6">
      <h1 className="font-serif text-3xl text-olive">Harvest marketplace</h1>
      <div className="flex gap-2">{(["all", "mine"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 ${tab === t ? "bg-olive text-canvas" : "bg-sage"}`}>{t === "all" ? "Browse produce" : "My listings"}</button>)}</div>
      {err && <p role="alert" className="rounded-lg bg-terrabg text-terra p-3">{parseError(err).message}</p>}
      {tab === "mine" && (
        <form onSubmit={handleSubmit((v) => save.mutate(v))} className="rounded-2xl border border-line bg-sand p-4 grid gap-3 sm:grid-cols-2">
          <h2 className="font-serif text-xl text-olive sm:col-span-2">{editing ? "Edit listing" : "List produce for sale"}</h2>
          {field("productName", "Produce")}{field("description", "Description")}{field("price", "Price (KES)", "number")}{field("quantityAvailable", "Quantity available", "number")}
          <div className="sm:col-span-2 flex gap-3"><button disabled={save.isPending} className={btnCls}>{editing ? "Save changes" : "Publish listing"}</button>
            {editing && <button type="button" className="underline" onClick={() => { setEditing(null); reset({ productName: "", description: "", price: undefined, quantityAvailable: undefined }); }}>Cancel</button>}</div>
        </form>)}
      {q.isLoading && <p>Loading…</p>}
      {q.isError && <p role="alert" className="text-terra">{parseError(q.error).message}</p>}
      {q.data?.length === 0 && <p>{tab === "all" ? "Nothing is listed for sale yet." : "You haven't listed any produce yet."}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {q.data?.map((p) => (
          <div key={p.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex justify-between gap-2"><p className="font-serif text-xl text-olive">{p.productName}</p><Badge status={p.status} /></div>
            <p className="text-sm my-1">{p.description}</p>
            <p className="tabular-nums text-forest">{KES.format(p.price)} · {p.quantityAvailable} available</p>
            {tab === "mine" && <div className="mt-3 flex gap-3 text-sm">
              <button className="underline" onClick={() => { setEditing(p.id); reset({ productName: p.productName, description: p.description, price: p.price, quantityAvailable: p.quantityAvailable }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
              <button className="underline text-terra" disabled={del.isPending} onClick={() => confirm("Delete this listing?") && del.mutate(p.id)}>Delete</button></div>}
          </div>
        ))}
      </div>
    </section>
  );
}
