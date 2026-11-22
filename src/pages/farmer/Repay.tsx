import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Smartphone } from "lucide-react";
import { api, parseError, type MpesaStk } from "../../api";
import { useLoans, NidPrompt } from "../../hooks";
import { KES, btnCls, inputCls } from "../../ui";
const schema = z.object({
  loanId: z.coerce.number().positive("Choose a loan"),
  amount: z.coerce.number().positive("Enter an amount"),
  phoneNumber: z.string().transform((p) => p.replace(/[\s+-]/g, "").replace(/^0/, "254")).pipe(z.string().regex(/^254[17]\d{8}$/, "Use a Safaricom number like 0712 345 678")),
});
type F = z.infer<typeof schema>;
type Wait = { loanId: number; before: number; message: string; ticks: number };
export default function Repay() {
  const { nid, loans, setNid } = useLoans();
  const qc = useQueryClient();
  const [sp] = useSearchParams();
  const open = loans.filter((l) => ["ACTIVE", "APPROVED", "OVERDUE"].includes(l.status));
  const { register, handleSubmit, watch, setValue, setError, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { loanId: Number(sp.get("loan")) || undefined } });
  const wanted = Number(sp.get("loan"));
  useEffect(() => { if (wanted && open.some((l) => l.loanId === wanted)) setValue("loanId", wanted); }, [wanted, loans.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const sel = open.find((l) => l.loanId === Number(watch("loanId")));
  const owed = sel ? sel.remainingBalance ?? sel.totalPayment : undefined;
  const [wait, setWait] = useState<Wait | null>(null);
  const push = useMutation({
    mutationFn: (v: F) => api.post<MpesaStk>(`/api/loan-payments/mpesa/${v.loanId}`, { amount: v.amount, phoneNumber: v.phoneNumber }),
    onSuccess: (r, v) => setWait({ loanId: v.loanId, before: owed ?? 0, message: r.data.customerMessage ?? "Check your phone and enter your M-Pesa PIN.", ticks: 0 }),
    onError: (e) => Object.entries(parseError(e).fields).forEach(([k, m]) => setError(k as keyof F, { message: m })),
  });
  const paid = wait && loans.find((l) => l.loanId === wait.loanId) && (() => { const l = loans.find((x) => x.loanId === wait.loanId)!; return l.status === "COMPLETED" || (l.remainingBalance !== undefined && l.remainingBalance < wait.before); })();
  useEffect(() => {
    if (!wait || paid || wait.ticks >= 24) return;
    const t = setTimeout(() => { qc.invalidateQueries({ queryKey: ["loans"] }); setWait((w) => w && { ...w, ticks: w.ticks + 1 }); }, 5000);
    return () => clearTimeout(t);
  }, [wait, paid, qc]);
  return (
    <section className="max-w-xl space-y-6">
      <div><h1 className="font-serif text-3xl text-olive">Repay with M-Pesa</h1><p>We send a payment prompt to your phone. Enter your M-Pesa PIN to confirm.</p></div>
      {!nid && <NidPrompt onSave={setNid} />}
      {nid && open.length === 0 && <p>You have no open loans to repay.</p>}
      {wait ? (
        <div role="status" className={`rounded-2xl p-5 ${paid ? "bg-sage" : "bg-sand border border-line"}`}>
          <Smartphone className="text-forest mb-2" />
          {paid ? <><p className="font-serif text-xl text-olive">Payment received</p><p>Your balance has been updated.</p></> : (
            <><p className="font-serif text-xl text-olive">{wait.ticks >= 24 ? "Still waiting for confirmation" : "Waiting for your payment…"}</p><p>{wait.message}</p>
              {wait.ticks >= 24 && <p className="mt-1">If you already paid, your balance will update shortly. You can check My loans later.</p>}</>)}
          <button className="underline mt-3" onClick={() => { setWait(null); push.reset(); }}>Make another payment</button>
        </div>
      ) : open.length > 0 && (
        <form onSubmit={handleSubmit((v) => push.mutate(v))} className="space-y-4">
          {push.isError && <p role="alert" className="rounded-lg bg-terrabg text-terra p-3">{parseError(push.error).message}</p>}
          <label className="block">Loan<select className={inputCls} defaultValue="" {...register("loanId")}><option value="" disabled>Select a loan…</option>{open.map((l) => <option key={l.loanId} value={l.loanId}>{l.seasonName} · {KES.format(l.amount)}</option>)}</select>{errors.loanId && <span className="text-terra text-sm">{errors.loanId.message}</span>}</label>
          <label className="block">Amount (KES)<input className={`${inputCls} tabular-nums`} type="number" step="any" {...register("amount")} />{errors.amount && <span className="text-terra text-sm">{errors.amount.message}</span>}</label>
          {owed !== undefined && <p className="text-sm tabular-nums">Outstanding: {KES.format(owed)} <button type="button" className="underline ml-2" onClick={() => setValue("amount", owed)}>Pay in full</button></p>}
          <label className="block">M-Pesa phone number<input className={inputCls} inputMode="tel" placeholder="0712 345 678" {...register("phoneNumber")} />{errors.phoneNumber && <span className="text-terra text-sm">{errors.phoneNumber.message}</span>}</label>
          <button disabled={push.isPending} className={`${btnCls} flex items-center gap-2`}><Smartphone size={16} />Send payment prompt</button>
        </form>
      )}
    </section>
  );
}
