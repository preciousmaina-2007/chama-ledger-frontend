import { useState, useMemo, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  ReceiptText,
  Users,
  Plus,
  Copy,
  Check,
  RotateCcw,
  LogOut,
  Download,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  CalendarClock,
} from "lucide-react";
import LoginScreen from "./components/LoginScreen";
import LogContributionModal from "./components/LogContributionModal";
import LogPayoutModal from "./components/LogPayoutModal";
import { chamaApi, clearTokens, getToken } from "./api/chamaApi";
import { DEMO_GROUP, INITIAL_MEMBERS, INITIAL_TRANSACTIONS } from "./data/mockData";
import JoinCreateGroupModal from "./components/JoinCreateGroupModal";

export default function App() {
  const [mode, setMode] = useState(getToken() ? "live" : null); // "live" | "demo" | null
  const [activeTab, setActiveTab] = useState("overview");
  const [group, setGroup] = useState(DEMO_GROUP);
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [showContributionModal, setShowContributionModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const triggerToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  };

  const loadLiveGroup = useCallback(async () => {
    setLoading(true);
    try {
      const groups = await chamaApi.getGroups();
      if (!groups.length) {
        triggerToast("No groups found yet. Create one in /admin/.");
        setLoading(false);
        return;
      }
      const detail = await chamaApi.getGroupDetail(groups[0].id);
      setGroup({
        id: detail.group.id,
        name: detail.group.name,
        inviteCode: detail.group.invite_code,
        contributionAmount: Number(detail.group.contribution_amount),
        frequency: detail.group.frequency,
        currentCycle: detail.group.current_cycle,
        nextRecipient: detail.members[0]?.name || "TBD",
        nextPayoutDate: "End of Cycle",
      });
      setMembers(
        detail.members.map((m) => ({
          id: m.id,
          name: m.name,
          role: m.role,
          status: m.status,
          totalContributed: Number(m.total_contributed),
        }))
      );
      setTransactions(
        detail.transactions.map((t) => ({
          id: t.id,
          date: t.date,
          member: t.member_name,
          memberId: t.member,
          type: t.type,
          amount: Number(t.amount),
          reference: t.reference,
          note: t.note,
        }))
      );
    } catch (err) {
      triggerToast(err.message);
      clearTokens();
      setMode(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode === "live") {
      loadLiveGroup();
    }
  }, [mode, loadLiveGroup]);

  const handleDemoLogin = () => {
    setGroup(DEMO_GROUP);
    setMembers(INITIAL_MEMBERS);
    setTransactions(INITIAL_TRANSACTIONS);
    setMode("demo");
  };

  const handleLogout = () => {
    clearTokens();
    setMode(null);
  };

  const poolBalance = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );

  const paidCount = members.filter((m) => m.status === "Paid").length;
  const progressPct = members.length ? Math.round((paidCount / members.length) * 100) : 0;
  const cycleTarget = members.length * group.contributionAmount;
  const cycleCollected = paidCount * group.contributionAmount;

  const filteredTxns = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesType = filter === "ALL" || tx.type === filter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        tx.member.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [transactions, filter, search]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    triggerToast(`Invite code ${group.inviteCode} copied`);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAddContribution = async (newEntry) => {
    if (mode === "live") {
      try {
        const memberObj = members.find((m) => m.name === newEntry.member);
        const created = await chamaApi.logContribution(group.id, {
          member: memberObj?.id,
          amount: newEntry.amount,
          reference: newEntry.reference,
          note: newEntry.note,
        });
        triggerToast(`Saved to DB (${created.id})`);
        await loadLiveGroup();
      } catch (err) {
        triggerToast(err.message);
      }
      return;
    }

    const id = `TXN-${1000 + transactions.length + 1}`;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    setTransactions([{ id, date: now, ...newEntry }, ...transactions]);
    setMembers((prev) =>
      prev.map((m) =>
        m.name === newEntry.member
          ? { ...m, status: "Paid", totalContributed: m.totalContributed + newEntry.amount }
          : m
      )
    );
    triggerToast(`Contribution logged (${id})`);
  };

  const handleAddPayout = async (newEntry) => {
    if (mode === "live") {
      try {
        const memberObj = members.find((m) => m.name === newEntry.member);
        const created = await chamaApi.logPayout(group.id, {
          member: memberObj?.id,
          amount: Math.abs(newEntry.amount),
          reference: newEntry.reference,
          note: newEntry.note,
        });
        triggerToast(`Payout saved (${created.id})`);
        await loadLiveGroup();
      } catch (err) {
        triggerToast(err.message);
      }
      return;
    }

    const id = `TXN-${1000 + transactions.length + 1}`;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    setTransactions([{ id, date: now, ...newEntry }, ...transactions]);
    triggerToast(`Payout recorded for ${newEntry.member} (${id})`);
  };

  const handleReverse = async (tx) => {
    if (mode === "live") {
      try {
        const rev = await chamaApi.reverseTransaction(tx.id);
        triggerToast(`Reversal saved (${rev.id})`);
        await loadLiveGroup();
      } catch (err) {
        triggerToast(err.message);
      }
      return;
    }

    const id = `TXN-${1000 + transactions.length + 1}`;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    const reversal = {
      id,
      date: now,
      member: tx.member,
      type: "REVERSAL",
      amount: -tx.amount,
      reference: `REV-${tx.id}`,
      note: `Reversal of ${tx.id} (${tx.reference})`,
    };
    setTransactions([reversal, ...transactions]);
    triggerToast(`Reversal entry ${id} appended to ledger`);
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Date", "Member", "Type", "Reference", "Amount (KES)", "Note"];
    const rows = transactions.map((t) => [
      t.id,
      t.date,
      `"${t.member}"`,
      t.type,
      t.reference,
      t.amount,
      `"${t.note}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chamaledger-${group.inviteCode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast("CSV statement downloaded");
  };

  const initials = (name) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "ledger", label: "Ledger", icon: ReceiptText },
    { id: "members", label: "Members", icon: Users },
  ];

  if (!mode) {
    return (
      <LoginScreen
        onDemoLogin={handleDemoLogin}
        onAuthSuccess={() => setMode("live")}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#1A120E] text-[#F3E9DC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-[#F3E9DC]/10 bg-[#221813] p-5 justify-between">
        <div>
          <div className="flex items-center gap-2.5 px-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-[#C86D4E]/20 border border-[#C86D4E]/40 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-[#E08A6B]" />
            </div>
            <div>
              <p className="font-bold text-sm tracking-tight leading-none">ChamaLedger</p>
              <p className="text-[11px] text-[#A89588] mt-0.5">
                {mode === "live" ? "Live API Connected" : "Demo Mode"}
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === id
                    ? "bg-[#C86D4E]/15 text-[#F3E9DC] border border-[#C86D4E]/25"
                    : "text-[#A89588] hover:text-[#F3E9DC] hover:bg-[#F3E9DC]/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label === "Ledger" ? "Audit Ledger" : label}
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-[#1A120E]/70 border border-[#F3E9DC]/10">
            <p className="text-[11px] uppercase tracking-wider text-[#A89588] mb-1">
              Group Invite Code
            </p>
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-semibold text-[#E08A6B]">
                {group.inviteCode}
              </span>
              <button
                onClick={handleCopyCode}
                className="text-[#A89588] hover:text-[#F3E9DC] transition"
                title="Copy invite code"
              >
                {copied ? <Check className="w-4 h-4 text-[#E08A6B]" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#A89588] hover:text-[#E5989B] hover:bg-[#E5989B]/10 transition"
          >
            <LogOut className="w-4 h-4" /> {mode === "live" ? "Sign Out" : "Exit Demo"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        <header className="sticky top-0 z-20 backdrop-blur-md bg-[#1A120E]/85 border-b border-[#F3E9DC]/10 px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight">{group.name}</h1>
            <p className="text-xs text-[#A89588]">
              {group.currentCycle} • {group.frequency}: KES{" "}
              <span className="tabular-nums">{group.contributionAmount.toLocaleString()}</span>
              {loading && " • Syncing..."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="md:hidden px-2.5 py-2 rounded-xl border border-[#F3E9DC]/15 bg-[#221813] text-xs font-mono text-[#E08A6B] flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {group.inviteCode}
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3 py-2 rounded-xl border border-[#F3E9DC]/15 bg-[#221813] hover:bg-[#2C2019] text-xs font-medium flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              onClick={() => setShowPayoutModal(true)}
              className="px-3 py-2 rounded-xl border border-[#F3E9DC]/20 bg-[#F3E9DC]/10 hover:bg-[#F3E9DC]/20 text-[#F3E9DC] font-medium text-xs flex items-center gap-1.5 transition"
            >
              <ArrowUpRight className="w-3.5 h-3.5" /> Log Payout
            </button>

            <button
              onClick={() => setShowContributionModal(true)}
              className="px-3.5 py-2 rounded-xl bg-[#C86D4E] text-[#1A120E] hover:bg-[#D48166] font-semibold text-xs flex items-center gap-1.5 transition shadow-lg shadow-[#C86D4E]/15"
            >
              <Plus className="w-4 h-4" /> Log Contribution
            </button>
          </div>
        </header>

        <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          {activeTab === "overview" && (
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 p-6 rounded-2xl bg-gradient-to-br from-[#C86D4E]/25 via-[#261A14] to-[#221813] border border-[#C86D4E]/35 flex flex-col justify-between gap-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#E0A38B] font-medium">
                      Verified Pool Balance
                    </p>
                    <p className="text-3xl sm:text-4xl font-bold tracking-tight mt-2 tabular-nums text-[#F3E9DC]">
                      KES {poolBalance.toLocaleString()}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#C86D4E]/20 text-[#F3C8B6] border border-[#C86D4E]/30 whitespace-nowrap">
                    {mode === "live" ? "PostgreSQL/SQLite Sync" : "Audit Trail Active"}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-2 gap-2">
                    <span className="text-[#C7B3A5]">
                      {group.currentCycle} Collection Progress
                    </span>
                    <span className="font-mono text-[#F3E9DC] tabular-nums">
                      KES {cycleCollected.toLocaleString()} / {cycleTarget.toLocaleString()} ({progressPct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#1A120E]/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C86D4E] transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#221813] border border-[#F3E9DC]/10 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-wider text-[#A89588] font-medium">
                    Next Payout
                  </p>
                  <CalendarClock className="w-4 h-4 text-[#E0A38B]" />
                </div>

                <div className="my-4">
                  <p className="text-2xl font-bold tracking-tight">{group.nextRecipient}</p>
                  <p className="text-xs text-[#A89588] mt-1">
                    Scheduled for {group.nextPayoutDate}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F3E9DC]/10 flex items-center justify-between text-xs">
                  <span className="text-[#A89588]">Cycle Status</span>
                  <span className="font-semibold text-[#E0A38B] tabular-nums">
                    {paidCount} / {members.length} Paid
                  </span>
                </div>
              </div>
            </section>
          )}

          {(activeTab === "overview" || activeTab === "members") && (
            <section className="p-5 sm:p-6 rounded-2xl bg-[#221813] border border-[#F3E9DC]/10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold tracking-tight">Member Directory</h2>
                <span className="text-xs text-[#A89588]">{members.length} active members</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-[#1A120E]/60 border border-[#F3E9DC]/10 hover:border-[#C86D4E]/35 transition flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-full bg-[#C86D4E]/20 border border-[#C86D4E]/30 flex items-center justify-center text-xs font-bold text-[#F3E9DC]">
                        {initials(m.name)}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          m.status === "Paid"
                            ? "bg-[#C86D4E]/20 text-[#F3C8B6]"
                            : "bg-[#8C6D5A]/20 text-[#D4B8A5]"
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold leading-tight">{m.name}</p>
                      <p className="text-[11px] text-[#A89588] mt-0.5">{m.role}</p>
                    </div>
                    <p className="text-xs font-mono text-[#E6D5C3] tabular-nums pt-2 border-t border-[#F3E9DC]/10">
                      KES {m.totalContributed.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(activeTab === "overview" || activeTab === "ledger") && (
            <section className="p-5 sm:p-6 rounded-2xl bg-[#221813] border border-[#F3E9DC]/10">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">Immutable Audit Ledger</h2>
                  <p className="text-xs text-[#A89588] mt-0.5">
                    History cannot be overwritten—reversals append a compensating entry.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#A89588] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search name or ref..."
                      className="pl-8 pr-3 py-1.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-xs text-[#F3E9DC] placeholder-[#A89588] focus:outline-none focus:border-[#C86D4E] w-44"
                    />
                  </div>
                  <div className="flex gap-1 bg-[#1A120E] p-1 rounded-xl border border-[#F3E9DC]/10">
                    {["ALL", "CONTRIBUTION", "PAYOUT", "REVERSAL"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                          filter === tab
                            ? "bg-[#C86D4E] text-[#1A120E]"
                            : "text-[#A89588] hover:text-[#F3E9DC]"
                        }`}
                      >
                        {tab === "ALL" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#F3E9DC]/10 text-[11px] text-[#A89588] uppercase tracking-wider">
                      <th className="py-3 pr-3">Transaction</th>
                      <th className="py-3 pr-3">Reference</th>
                      <th className="py-3 pr-3">Type</th>
                      <th className="py-3 pr-3 text-right">Amount (KES)</th>
                      <th className="py-3 text-right">Audit Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3E9DC]/5">
                    {filteredTxns.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#F3E9DC]/[0.03] transition">
                        <td className="py-3.5 pr-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                tx.amount >= 0
                                  ? "bg-[#C86D4E]/15 text-[#E08A6B]"
                                  : "bg-[#6B4239]/30 text-[#D4A5A5]"
                              }`}
                            >
                              {tx.amount >= 0 ? (
                                <ArrowDownLeft className="w-4 h-4" />
                              ) : (
                                <ArrowUpRight className="w-4 h-4" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{tx.member}</p>
                              <p className="text-xs text-[#A89588]">
                                {tx.id} • {tx.note}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 pr-3 font-mono text-xs text-[#C7B3A5]">
                          {tx.reference}
                        </td>
                        <td className="py-3.5 pr-3">
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${
                              tx.type === "CONTRIBUTION"
                                ? "bg-[#C86D4E]/20 text-[#F3C8B6]"
                                : tx.type === "REVERSAL"
                                ? "bg-[#6B4239]/35 text-[#E8B4B8]"
                                : "bg-[#8C6D5A]/25 text-[#E6D5C3]"
                            }`}
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td
                          className={`py-3.5 pr-3 text-right font-mono font-semibold tabular-nums ${
                            tx.amount >= 0 ? "text-[#E0A38B]" : "text-[#D4A5A5]"
                          }`}
                        >
                          {tx.amount >= 0 ? "+" : ""}
                          {tx.amount.toLocaleString()}
                        </td>
                        <td className="py-3.5 text-right">
                          {tx.type === "CONTRIBUTION" && (
                            <button
                              onClick={() => handleReverse(tx)}
                              className="text-xs px-2.5 py-1 rounded-lg border border-[#F3E9DC]/10 text-[#A89588] hover:text-[#F3E9DC] hover:border-[#C86D4E]/40 hover:bg-[#C86D4E]/15 inline-flex items-center gap-1 transition"
                            >
                              <RotateCcw className="w-3 h-3" /> Reverse
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredTxns.length === 0 && (
                      <tr>
                        <td colSpan="5" className="py-8 text-center text-xs text-[#A89588]">
                          No transactions match your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#221813]/95 backdrop-blur-md border-t border-[#F3E9DC]/10 px-4 py-2 flex items-center justify-around">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-medium transition ${
              activeTab === id ? "text-[#E08A6B]" : "text-[#A89588]"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-medium text-[#A89588] hover:text-[#E5989B] transition"
        >
          <LogOut className="w-4 h-4" />
          Exit
        </button>
      </nav>

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl bg-[#221813] border border-[#C86D4E]/45 text-[#F3E9DC] text-xs font-medium shadow-2xl shadow-black/50 flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#E08A6B]" />
          {toast}
        </div>
      )}

      {showContributionModal && (
        <LogContributionModal
          members={members}
          onClose={() => setShowContributionModal(false)}
          onSave={handleAddContribution}
        />
      )}

      {showPayoutModal && (
        <LogPayoutModal
          members={members}
          defaultRecipient={group.nextRecipient}
          poolBalance={poolBalance}
          onClose={() => setShowPayoutModal(false)}
          onSave={handleAddPayout}
        />
      )}
    </div>
  );
}