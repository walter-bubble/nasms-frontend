import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, parseError, type LoanPackage } from "../../api";
import { useLoans, NidPrompt } from "../../hooks";
import { btnCls, KES } from "../../ui";
export default function Packages() {
  const { nid, setNid } = useLoans();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["packages"], queryFn: async () => (await api.get<LoanPackage[]>("/api/loan-package")).data });
  const apply = useMutation({ mutationFn: (id: number) => api.post(`/api/loans/${nid}/package/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ["loans"] }) });
  return (
    <section className="space-y-6">
      <div><h1 className="font-serif text-3xl text-olive">Loan packages</h1><p>Choose a seasonal loan that fits your farm size. You can hold one active loan at a time.</p></div>
      {!nid && <NidPrompt onSave={setNid} />}
      {apply.isSuccess && <p role="status" className="rounded-lg bg-sage p-3">Loan created. <Link to="/farmer/loans" className="underline">See my loans</Link></p>}
      {apply.isError && <p role="alert" className="rounded-lg bg-terrabg text-terra p-3">{parseError(apply.error).message}</p>}
      {q.isLoading && <p>Loading…</p>}
      {q.isError && <p role="alert" className="text-terra">{parseError(q.error).message}</p>}
      {q.data?.length === 0 && <p>No loan packages are open right now.</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {q.data?.map((p) => (
          <div key={p.id} className="rounded-2xl border border-line bg-white p-5 flex flex-col">
            <p className="text-sm text-leaf">{p.farmingSeason?.seasonName ?? "Seasonal loan"}</p>
            <p className="font-serif text-3xl text-olive tabular-nums">{KES.format(p.amount)}</p>
            <dl className="my-3 grid grid-cols-2 gap-y-1 text-sm tabular-nums">
              <dt>Interest</dt><dd>{p.interestRate}%</dd><dt>Duration</dt><dd>{p.durationMonths} months</dd>
              <dt>Monthly penalty</dt><dd>{KES.format(p.monthlyPenalty)}</dd><dt>Farm size</dt><dd>{p.minimumFarmSize}–{p.maximumFarmSize} acres</dd>
            </dl>
            <p className="text-sm flex-1">{p.description}</p>
            <button disabled={!nid || apply.isPending} onClick={() => apply.mutate(p.id)} className={`${btnCls} mt-4`}>Apply for this loan</button>
          </div>
        ))}
      </div>
    </section>
  );
}
