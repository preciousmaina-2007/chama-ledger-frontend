import { useState } from "react";
import { X, ArrowUpRight } from "lucide-react";

export default function LogPayoutModal({ members, defaultRecipient, poolBalance, onClose, onSave }) {
  const [member, setMember] = useState(defaultRecipient || members[0]?.name || "");
  const [amount, setAmount] = useState(Math.min(25000, Math.max(0, poolBalance)));
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!reference.trim() || numericAmount <= 0) return;

    onSave({
      member,
      type: "PAYOUT",
      amount: -Math.abs(numericAmount),
      reference: reference.trim().toUpperCase(),
      note: note.trim() || "Scheduled cycle payout",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#1A120E]/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#221813] border border-[#F3E9DC]/10 text-[#F3E9DC] rounded-2xl w-full max-w-md p-6 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#8C6D5A]/25 border border-[#8C6D5A]/40 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4 text-[#E6D5C3]" />
            </div>
            <div>
              <h2 className="text-base font-semibold leading-none">Record Payout</h2>
              <p className="text-[11px] text-[#A89588] mt-1">
                Available pool: KES {poolBalance.toLocaleString()}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#A89588] hover:text-[#F3E9DC] p-1 rounded-lg hover:bg-[#F3E9DC]/5 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
              Recipient
            </label>
            <select
              value={member}
              onChange={(e) => setMember(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] text-sm focus:border-[#C86D4E] focus:outline-none transition"
            >
              {members.map((m) => (
                <option key={m.id} value={m.name} className="bg-[#221813]">
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
              Payout Amount (KES)
            </label>
            <input
              type="number"
              min="1"
              max={poolBalance > 0 ? poolBalance : undefined}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] text-sm font-mono tabular-nums focus:border-[#C86D4E] focus:outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
              Disbursement Ref Code
            </label>
            <input
              type="text"
              placeholder="e.g. PAY-JAN-2027"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 text-sm uppercase font-mono focus:border-[#C86D4E] focus:outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
              Note (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. January cycle payout"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 text-sm focus:border-[#C86D4E] focus:outline-none transition"
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-[#F3E9DC]/15 text-[#A89588] hover:text-[#F3E9DC] hover:bg-[#F3E9DC]/5 text-sm font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-[#F3E9DC] text-[#1A120E] hover:bg-white font-semibold text-sm transition"
            >
              Record Payout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}