import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, parseError, type Farmer } from "../../api";
import { inputCls } from "../../ui";
export default function Farmers() {
  const qc = useQueryClient();
  const [term, setTerm] = useState("");
  const q = useQuery({ queryKey: ["farmers"], queryFn: async () => (await api.get<Farmer[]>("/api/farmers")).data });
  const del = useMutation({ mutationFn: (id: number) => api.delete(`/api/farmers/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ["farmers"] }) });
  const t = term.toLowerCase();
  const rows = (q.data ?? []).filter((f) => !t || [f.name, f.county, f.email, String(f.nationalId)].some((x) => x?.toLowerCase().includes(t)));
  return (
    <section>
      <h1 className="font-serif text-3xl text-olive mb-4">Registered farmers</h1>
      <input className={`${inputCls} max-w-md mb-4`} placeholder="Search by name, county, email or National ID" aria-label="Search farmers" value={term} onChange={(e) => setTerm(e.target.value)} />
      {q.isLoading && <p>Loading…</p>}
      {q.isError && <p role="alert" className="text-terra">{parseError(q.error).message}</p>}
      {del.isError && <p role="alert" className="rounded-lg bg-terrabg text-terra p-3 mb-3">{parseError(del.error).message}</p>}
      {q.isSuccess && rows.length === 0 && <p>No farmers found.</p>}
      {rows.length > 0 && <div className="overflow-x-auto"><table className="w-full text-left tabular-nums">
        <thead><tr className="border-b border-line"><th className="py-2">Farmer</th><th>National ID</th><th>County</th><th>Farm size</th><th>Contact</th><th></th></tr></thead>
        <tbody>{rows.map((f) => <tr key={f.id} className="border-b border-line/60"><td className="py-2">{f.name}<br /><span className="text-sm">@{f.userName}</span></td><td>{f.nationalId}</td><td>{f.county}</td><td>{f.farmSize} acres</td><td>{f.phoneNumber}<br /><span className="text-sm">{f.email}</span></td>
          <td><button className="underline text-terra" disabled={del.isPending} onClick={() => confirm(`Delete ${f.name}? This cannot be undone.`) && del.mutate(f.id)}>Delete</button></td></tr>)}</tbody>
      </table></div>}
    </section>
  );
}
