import { useState } from "react";
import { X, Users, Plus, KeyRound, AlertCircle } from "lucide-react";
import { chamaApi } from "../api/chamaApi";

export default function JoinCreateGroupModal({ onClose, onSuccess }) {
  const [tab, setTab] = useState("join"); // "join" | "create"
  const [inviteCode, setInviteCode] = useState("");
  const [name, setName] = useState("");
  const [contributionAmount, setContributionAmount] = useState(5000);
  const [frequency, setFrequency] = useState("MONTHLY");
  const [currentCycle, setCurrentCycle] = useState("January 2027");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (tab === "join") {
        await chamaApi.joinGroup(inviteCode.trim().toUpperCase());
        onSuccess("Joined group successfully");
      } else {
        await chamaApi.createGroup({
          name: name.trim(),
          contribution_amount: Number(contributionAmount),
          frequency,
          current_cycle: currentCycle.trim() || "January 2027",
        });
        onSuccess(`Created "${name.trim()}"`);
      }
      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#1A120E]/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#221813] border border-[#F3E9DC]/10 text-[#F3E9DC] rounded-2xl w-full max-w-md p-6 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#C86D4E]/20 border border-[#C86D4E]/35 flex items-center justify-center">
              <Users className="w-4 h-4 text-[#E08A6B]" />
            </div>
            <div>
              <h2 className="text-base font-semibold leading-none">
                {tab === "join" ? "Join a Chama" : "Create a Chama"}
              </h2>
              <p className="text-[11px] text-[#A89588] mt-1">
                {tab === "join"
                  ? "Enter an invite code from your group admin"
                  : "Start a new group with an immutable ledger"}
              </p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-[#A89588] hover:text-[#F3E9DC] p-1 rounded-lg hover:bg-[#F3E9DC]/5 transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Join / Create Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 mb-5">
          <button
            type="button"
            onClick={() => {
              setTab("join");
              setError("");
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              tab === "join"
                ? "bg-[#C86D4E] text-[#1A120E]"
                : "text-[#A89588] hover:text-[#F3E9DC]"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> Join via Code
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("create");
              setError("");
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              tab === "create"
                ? "bg-[#C86D4E] text-[#1A120E]"
                : "text-[#A89588] hover:text-[#F3E9DC]"
            }`}
          >
            <Plus className="w-3.5 h-3.5" /> Create New
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === "join" ? (
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
                Invite Code
              </label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="e.g. NBC-2027"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 text-sm uppercase font-mono focus:border-[#C86D4E] focus:outline-none transition"
                required
              />
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
                  Group Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Westlands Investors Chama"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 text-sm focus:border-[#C86D4E] focus:outline-none transition"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
                    Contribution (KES)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={contributionAmount}
                    onChange={(e) => setContributionAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] text-sm font-mono tabular-nums focus:border-[#C86D4E] focus:outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
                    Frequency
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] text-sm focus:border-[#C86D4E] focus:outline-none transition"
                  >
                    <option value="MONTHLY" className="bg-[#221813]">Monthly</option>
                    <option value="WEEKLY" className="bg-[#221813]">Weekly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
                  Current Cycle
                </label>
                <input
                  type="text"
                  value={currentCycle}
                  onChange={(e) => setCurrentCycle(e.target.value)}
                  placeholder="e.g. January 2027"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 text-sm focus:border-[#C86D4E] focus:outline-none transition"
                  required
                />
              </div>
            </>
          )}

          <div className="flex gap-3 pt-2">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-[#F3E9DC]/15 text-[#A89588] hover:text-[#F3E9DC] hover:bg-[#F3E9DC]/5 text-sm font-medium transition"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-[#C86D4E] text-[#1A120E] hover:bg-[#D48166] font-semibold text-sm transition shadow-lg shadow-[#C86D4E]/15 disabled:opacity-60"
            >
              {loading
                ? tab === "join"
                  ? "Joining..."
                  : "Creating..."
                : tab === "join"
                ? "Join Group"
                : "Create Group"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}