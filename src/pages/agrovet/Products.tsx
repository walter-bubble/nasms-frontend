import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, parseError, type AgrovetProduct } from "../../api";
import { Badge, KES, btnCls, inputCls, pretty } from "../../ui";
import { CATS } from "../AgrovetApply";
const schema = z.object({
  productName: z.string().min(2, "Required").max(150), category: z.string().min(1, "Choose a category"), brand: z.string().max(100).optional(), description: z.string().max(1000).optional(),
  quantityAvailable: z.coerce.number().positive("Must be above 0"), price: z.coerce.number().positive("Must be above 0"), unit: z.string().min(1, "Required").max(20),
});
type F = z.infer<typeof schema>;
const EMPTY = { productName: "", category: "", brand: "", description: "", quantityAvailable: undefined, price: undefined, unit: "" };
export default function Products() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<number | null>(null);
  const q = useQuery({ queryKey: ["ag-products"], queryFn: async () => (await api.get<AgrovetProduct[]>("/api/agrovet-product/my-products")).data });
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema) });
  const refresh = () => qc.invalidateQueries({ queryKey: ["ag-products"] });
  const save = useMutation({
    mutationFn: (v: F) => (editing ? api.put(`/api/agrovet-product/${editing}`, v) : api.post("/api/agrovet-product", v)),
    onSuccess: () => { reset(EMPTY as never); setEditing(null); refresh(); },
    onError: (e) => Object.entries(parseError(e).fields).forEach(([k, m]) => setError(k as keyof F, { message: m })),
  });
  const off = useMutation({ mutationFn: (id: number) => api.patch(`/api/agrovet-product/${id}/deactivate`), onSuccess: refresh });
  const f = (k: keyof F, l: string, t = "text") => <label className="block">{l}<input className={inputCls} type={t} step="any" {...register(k)} />{errors[k] && <span className="text-terra text-sm">{errors[k]!.message}</span>}</label>;
  return (
    <section className="space-y-6">
      <h1 className="font-serif text-3xl text-olive">My products</h1>
      <form onSubmit={handleSubmit((v) => save.mutate(v))} className="rounded-2xl border border-line bg-sand p-4 grid gap-3 sm:grid-cols-2">
        <h2 className="font-serif text-xl text-olive sm:col-span-2">{editing ? "Edit product" : "Add a product"}</h2>
        {f("productName", "Product name")}
        <label className="block">Category<select className={inputCls} defaultValue="" {...register("category")}><option value="" disabled>Select…</option>{CATS.map((c) => <option key={c} value={c}>{pretty(c)}</option>)}</select>{errors.category && <span className="text-terra text-sm">{errors.category.message}</span>}</label>
        {f("brand", "Brand (optional)")}{f("unit", "Unit (e.g. kg, litre, bag)")}{f("quantityAvailable", "Quantity in stock", "number")}{f("price", "Price per unit (KES)", "number")}
        <div className="sm:col-span-2">{f("description", "Description (optional)")}</div>
        {save.isError && <p role="alert" className="text-terra sm:col-span-2">{parseError(save.error).message}</p>}
        <div className="sm:col-span-2 flex gap-3"><button disabled={save.isPending} className={btnCls}>{editing ? "Save changes" : "Add product"}</button>
          {editing && <button type="button" className="underline" onClick={() => { setEditing(null); reset(EMPTY as never); }}>Cancel</button>}</div>
      </form>
      {off.isError && <p role="alert" className="text-terra">{parseError(off.error).message}</p>}
      {q.isLoading && <p>Loading…</p>}
      {q.data?.length === 0 && <p>You haven't added any products yet.</p>}
      <div className="overflow-x-auto"><table className="w-full text-left tabular-nums">
        {!!q.data?.length && <thead><tr className="border-b border-line"><th className="py-2">Product</th><th>Category</th><th>Price</th><th>In stock</th><th>Status</th><th></th></tr></thead>}
        <tbody>{q.data?.map((p) => (
          <tr key={p.id} className={`border-b border-line/60 ${p.active ? "" : "opacity-60"}`}>
            <td className="py-2">{p.productName}<br /><span className="text-sm">{p.brand}</span></td><td>{pretty(p.category)}</td><td>{KES.format(p.price)} / {p.unit}</td><td>{p.quantityAvailable} {p.unit}</td>
            <td><Badge status={p.active ? p.stockStatus : "INACTIVE"} /></td>
            <td className="space-x-3 whitespace-nowrap"><button className="underline" onClick={() => { setEditing(p.id); reset({ productName: p.productName, category: p.category, brand: p.brand ?? "", description: p.description ?? "", quantityAvailable: p.quantityAvailable, price: p.price, unit: p.unit }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
              {p.active && <button className="underline text-terra" disabled={off.isPending} onClick={() => confirm(`Deactivate ${p.productName}? Farmers will no longer see it.`) && off.mutate(p.id)}>Deactivate</button>}</td>
          </tr>))}</tbody>
      </table></div>
    </section>
  );
}
