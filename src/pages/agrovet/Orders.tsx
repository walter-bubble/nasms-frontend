import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, parseError, type AgrovetOrder } from "../../api";
import { Badge, KES, btnCls, fmtDate, inputCls } from "../../ui";
export default function Orders() {
  const qc = useQueryClient();
  const [cancelling, setCancelling] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const q = useQuery({ queryKey: ["ag-orders"], queryFn: async () => (await api.get<AgrovetOrder[]>("/api/agrovet/orders")).data });
  const done = { onSuccess: () => { setCancelling(null); setReason(""); qc.invalidateQueries({ queryKey: ["ag-orders"] }); qc.invalidateQueries({ queryKey: ["ag-products"] }); } };
  const act = useMutation({ mutationFn: (v: { id: number; verb: "approve" | "reject" | "fulfill" }) => api.put(`/api/agrovet/orders/${v.id}/${v.verb}`), ...done });
  const cancel = useMutation({ mutationFn: (id: number) => api.put(`/api/agrovet/orders/${id}/cancel`, { reason }), ...done });
  const err = act.error ?? cancel.error;
  const busy = act.isPending || cancel.isPending;
  return (
    <section>
      <h1 className="font-serif text-3xl text-olive mb-1">Orders</h1>
      <p className="mb-6">Approve an order to accept it, then mark it fulfilled once the farmer has received the inputs. Fulfilling reduces your stock.</p>
      {q.isLoading && <p>Loading…</p>}
      {q.isError && <p role="alert" className="text-terra">{parseError(q.error).message}</p>}
      {err && <p role="alert" className="rounded-lg bg-terrabg text-terra p-3 mb-3">{parseError(err).message}</p>}
      {q.data?.length === 0 && <p>No orders have been forwarded to you yet.</p>}
      <ul className="space-y-4">
        {q.data?.map((o) => (
          <li key={o.id} className="rounded-xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium tabular-nums">Request #{o.farmerInputRequestId} <span className="font-normal text-sm">· forwarded {fmtDate(o.forwardedAt)}</span></p><Badge status={o.status} /></div>
            <ul className="my-3 text-sm tabular-nums divide-y divide-line">{o.items.map((i) => <li key={i.id} className="py-1 flex justify-between gap-2"><span>{i.productName} · {i.quantity} {i.unit} × {KES.format(i.unitPrice)}</span><span>{KES.format(i.subtotal)}</span></li>)}</ul>
            <p className="text-right font-medium tabular-nums">Total {KES.format(o.totalAmount)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {o.status === "PENDING" && <><button disabled={busy} className={btnCls} onClick={() => act.mutate({ id: o.id, verb: "approve" })}>Approve</button>
                <button disabled={busy} className="rounded-lg border border-terra text-terra px-4 py-2" onClick={() => act.mutate({ id: o.id, verb: "reject" })}>Reject</button></>}
              {o.status === "APPROVED" && <button disabled={busy} className={btnCls} onClick={() => act.mutate({ id: o.id, verb: "fulfill" })}>Mark fulfilled</button>}
              {["PENDING", "APPROVED"].includes(o.status) && cancelling !== o.id && <button className="underline px-2" onClick={() => setCancelling(o.id)}>Cancel order</button>}
            </div>
            {cancelling === o.id && (
              <div className="mt-3 flex flex-wrap gap-2 items-end"><label className="flex-1 min-w-48">Reason for cancelling<input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
                <button disabled={busy || !reason.trim()} className="rounded-lg bg-terra text-white px-4 py-2 disabled:opacity-60" onClick={() => cancel.mutate(o.id)}>Confirm cancel</button>
                <button className="underline" onClick={() => setCancelling(null)}>Keep order</button></div>)}
          </li>
        ))}
      </ul>
    </section>
  );
}
