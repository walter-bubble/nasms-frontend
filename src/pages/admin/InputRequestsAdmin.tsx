import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, parseError, type InputRequest } from "../../api";
import { Badge, btnCls, fmtDate } from "../../ui";
const REVIEWABLE = ["SUBMITTED", "UNDER_REVIEW", "PARTIALLY_REVIEWED"];
const FORWARDABLE = ["APPROVED", "PARTIALLY_FORWARDED"];
export default function InputRequestsAdmin() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["requests"], queryFn: async () => (await api.get<InputRequest[]>("/api/farmer/input-requests")).data });
  const done = { onSuccess: () => qc.invalidateQueries({ queryKey: ["requests"] }) };
  const review = useMutation({ mutationFn: (v: { id: number; approved: boolean }) => api.put(`/api/farmer/input-requests/${v.id}/review`, { approved: v.approved }), ...done });
  const forward = useMutation({ mutationFn: (id: number) => api.post(`/api/farmer/input-requests/${id}/forward`), ...done });
  const err = review.error ?? forward.error;
  const busy = review.isPending || forward.isPending;
  return (
    <section>
      <h1 className="font-serif text-3xl text-olive mb-1">Input requests</h1>
      <p className="mb-6">Approve or reject farmer requests, then forward approved ones to the agrovets.</p>
      {q.isLoading && <p>Loading…</p>}
      {q.isError && <p role="alert" className="text-terra">{parseError(q.error).message}</p>}
      {err && <p role="alert" className="rounded-lg bg-terrabg text-terra p-3 mb-3">{parseError(err).message}</p>}
      {q.data?.length === 0 && <p>No requests yet.</p>}
      <ul className="space-y-4">
        {q.data?.map((r) => (
          <li key={r.requestId} className="rounded-xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="font-medium">{r.farmerName}</p><p className="text-sm">{r.farmerEmail} · <span className="tabular-nums">{fmtDate(r.createdAt)}</span></p></div>
              <Badge status={r.status} />
            </div>
            <ul className="my-3 text-sm tabular-nums divide-y divide-line">{r.items.map((i) => <li key={i.productId} className="py-1 flex justify-between gap-2"><span>{i.productName} <span className="text-olive/70">({i.agrovetName})</span></span><span>{i.quantity} {i.unit}</span></li>)}</ul>
            <div className="flex gap-2">
              {REVIEWABLE.includes(r.status) && <>
                <button disabled={busy} onClick={() => review.mutate({ id: r.requestId, approved: true })} className={btnCls}>Approve</button>
                <button disabled={busy} onClick={() => review.mutate({ id: r.requestId, approved: false })} className="rounded-lg border border-terra text-terra px-4 py-2">Reject</button></>}
              {FORWARDABLE.includes(r.status) && <button disabled={busy} onClick={() => forward.mutate(r.requestId)} className={btnCls}>Forward to agrovets</button>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
