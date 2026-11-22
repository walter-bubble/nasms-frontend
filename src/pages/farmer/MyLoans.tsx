import { Link } from "react-router-dom";
import { parseError } from "../../api";
import { useLoans, NidPrompt } from "../../hooks";
import { Badge, KES, fmtDate } from "../../ui";
export default function MyLoans() {
  const { nid, loans, q, setNid } = useLoans();
  return (
    <section>
      <h1 className="font-serif text-3xl text-olive mb-6">My loans</h1>
      {!nid && <NidPrompt onSave={setNid} />}
      {q.isLoading && <p>Loading…</p>}
      {q.isError && <p role="alert" className="text-terra">{parseError(q.error).message}</p>}
      {nid && q.isSuccess && loans.length === 0 && <p>You have no loans yet.</p>}
      {loans.length > 0 && <div className="overflow-x-auto"><table className="w-full text-left tabular-nums">
        <thead><tr className="border-b border-line"><th className="py-2">Season</th><th>Amount</th><th>Total to repay</th><th>Due</th><th>Status</th><th></th></tr></thead>
        <tbody>{loans.map((l) => <tr key={l.loanId} className="border-b border-line/60"><td className="py-2">{l.seasonName}</td><td>{KES.format(l.amount)}</td><td>{KES.format(l.totalPayment)}</td><td>{fmtDate(l.dueDate)}</td><td><Badge status={l.status} /></td><td>{["ACTIVE", "APPROVED", "OVERDUE"].includes(l.status) && <Link to={`/farmer/repay?loan=${l.loanId}`} className="underline text-forest">Repay</Link>}</td></tr>)}</tbody>
      </table></div>}
    </section>
  );
}
