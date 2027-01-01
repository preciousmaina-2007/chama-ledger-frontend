import { useState } from "react";
import { ShieldCheck, ArrowRight, Sparkles, AlertCircle, UserPlus } from "lucide-react";
import { chamaApi } from "../api/chamaApi";

export default function LoginScreen({ onDemoLogin, onAuthSuccess }) {
  const [authTab, setAuthTab] = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const switchTab = (tab) => {
    setAuthTab(tab);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (authTab === "register") {
        await chamaApi.register({
          username: username.trim(),
          email: email.trim(),
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          password,
        });
      }
      await chamaApi.login(username.trim(), password);
      onAuthSuccess();
    } catch (err) {
      setError(
        err.message ||
          (authTab === "register"
            ? "Could not create account. Try a different username."
            : "Invalid username or password.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A120E] text-[#F3E9DC] flex items-center justify-center px-6 py-10 relative overflow-hidden">
      {/* Subtle Clay Ambient Glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#C86D4E]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#C86D4E]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-md w-full border border-[#F3E9DC]/10 bg-[#221813] rounded-2xl p-8 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-lg bg-[#C86D4E]/20 border border-[#C86D4E]/40 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-[#E08A6B]" />
          </div>
          <div>
            <p className="font-bold text-sm tracking-tight leading-none">ChamaLedger</p>
            <p className="text-[11px] text-[#A89588] mt-0.5">Immutable Treasury</p>
          </div>
        </div>

        <h1 className="text-3xl font-bold tracking-tight mb-2 text-[#F3E9DC]">
          Transparent group savings.
        </h1>
        <p className="text-[#A89588] text-sm mb-6">
          Track contributions, scheduled payouts, and an immutable audit trail without spreadsheets.
        </p>

        {/* Sign In / Sign Up Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 mb-5">
          <button
            type="button"
            onClick={() => switchTab("login")}
            className={`py-2 rounded-lg text-xs font-semibold transition ${
              authTab === "login"
                ? "bg-[#C86D4E] text-[#1A120E]"
                : "text-[#A89588] hover:text-[#F3E9DC]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchTab("register")}
            className={`py-2 rounded-lg text-xs font-semibold transition ${
              authTab === "register"
                ? "bg-[#C86D4E] text-[#1A120E]"
                : "text-[#A89588] hover:text-[#F3E9DC]"
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 mb-6">
          {authTab === "register" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Jane"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 focus:border-[#C86D4E] focus:outline-none text-sm transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Doe"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 focus:border-[#C86D4E] focus:outline-none text-sm transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 focus:border-[#C86D4E] focus:outline-none text-sm transition"
                  required
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={authTab === "login" ? "e.g. amina" : "Choose a username"}
              className="w-full px-4 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 focus:border-[#C86D4E] focus:outline-none text-sm transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#A89588] mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              minLength={authTab === "register" ? 6 : undefined}
              className="w-full px-4 py-2.5 rounded-xl bg-[#1A120E] border border-[#F3E9DC]/10 text-[#F3E9DC] placeholder-[#A89588]/60 focus:border-[#C86D4E] focus:outline-none text-sm transition"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#F3E9DC] text-[#1A120E] font-semibold text-sm hover:bg-white transition flex items-center justify-center gap-2 disabled:opacity-60 mt-1"
          >
            {authTab === "login" ? (
              <>
                {loading ? "Signing in..." : "Sign In"} <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                {loading ? "Creating account..." : "Create Account"} <UserPlus className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-[#F3E9DC]/10"></div>
          <span className="flex-shrink mx-3 text-xs text-[#A89588] uppercase">or</span>
          <div className="flex-grow border-t border-[#F3E9DC]/10"></div>
        </div>

        <button
          onClick={onDemoLogin}
          className="w-full py-3 rounded-xl border border-[#C86D4E]/40 bg-[#C86D4E]/15 text-[#F3C8B6] font-medium text-sm hover:bg-[#C86D4E]/25 transition flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-[#E08A6B]" />
          Try Live Demo (No Sign-Up)
        </button>
      </div>
    </div>
  );
}