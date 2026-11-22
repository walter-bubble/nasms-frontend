import { useQuery } from "@tanstack/react-query";
import { api, parseError, type Product } from "../../api";
import { Badge, KES, pretty } from "../../ui";
type P = Product & { active: boolean };
export default function AllProducts() {
  const q = useQuery({ queryKey: ["ag-all"], queryFn: async () => (await api.get<P[]>("/api/agrovet-product/admin/all")).data });
  return (
    <section>
      <h1 className="font-serif text-3xl text-olive mb-4">Agrovet products</h1>
      {q.isLoading && <p>Loading…</p>}
      {q.isError && <p role="alert" className="text-terra">{parseError(q.error).message}</p>}
      {q.data?.length === 0 && <p>No products have been added yet.</p>}
      {!!q.data?.length && <div className="overflow-x-auto"><table className="w-full text-left tabular-nums">
        <thead><tr className="border-b border-line"><th className="py-2">Product</th><th>Agrovet</th><th>Category</th><th>Price</th><th>In stock</th><th>Status</th></tr></thead>
        <tbody>{q.data.map((p) => <tr key={p.id} className={`border-b border-line/60 ${p.active ? "" : "opacity-60"}`}><td className="py-2">{p.productName}</td><td>{p.agrovetName}</td><td>{pretty(p.category)}</td><td>{KES.format(p.price)} / {p.unit}</td><td>{p.quantityAvailable} {p.unit}</td><td><Badge status={p.active ? p.stockStatus : "INACTIVE"} /></td></tr>)}</tbody>
      </table></div>}
    </section>
  );
}
