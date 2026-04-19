import { useState, useEffect } from "react";

const DEFAULT_CHALLENGES = [
  { id: 1, name: "GoatFunded $10k", targetNaira: 90000, firm: "GoatFunded", accountSize: "$10,000", phase: 2, custom: false },
  { id: 2, name: "MyFundedFX $10k", targetNaira: 82000, firm: "MyFundedFX", accountSize: "$10,000", phase: 2, custom: false },
  { id: 3, name: "The5ers Bootcamp", targetNaira: 142000, firm: "The5ers", accountSize: "$6,000", phase: 2, custom: false },
  { id: 4, name: "GoatFunded $25k", targetNaira: 195000, firm: "GoatFunded", accountSize: "$25,000", phase: 3, custom: false },
  { id: 5, name: "FTMO $25k", targetNaira: 210000, firm: "FTMO", accountSize: "$25,000", phase: 3, custom: false },
  { id: 6, name: "FTMO $100k", targetNaira: 750000, firm: "FTMO", accountSize: "$100,000", phase: 4, custom: false },
];

const PHASE_LABELS = { 2: "Phase 2 - First Dollar", 3: "Phase 3 - Scaling", 4: "Phase 4 - Big Jump", 5: "Custom Accounts" };
const PHASE_COLORS = { 2: "#00E5A0", 3: "#FFB800", 4: "#FF6B35", 5: "#A78BFA" };
const USD_TO_NGN = 1580;

function formatNaira(val) {
  return "NGN " + Number(val).toLocaleString("en-NG");
}

function MonthBar({ month, onDelete }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 10, padding: "10px 14px", marginBottom: 8, fontSize: 13
    }}>
      <span style={{ color: "#aaa" }}>{month.label}</span>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        {month.savings > 0 && <span style={{ color: "#00E5A0" }}>+{formatNaira(month.savings)} saved</span>}
        {month.payout > 0 && <span style={{ color: "#FFB800" }}>+{formatNaira(month.payout)} payout</span>}
        <span style={{ color: "#fff", fontWeight: 600 }}>{formatNaira(month.savings + month.payout)}</span>
        <button onClick={onDelete} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>x</button>
      </div>
    </div>
  );
}

function PropSearchModal({ onClose, onAdd }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [selectedResult, setSelectedResult] = useState(null);
  const [phase, setPhase] = useState(5);

  async function searchPropFirm() {
    if (!query.trim()) return;
    setLoading(true);
    setResults(null);
    setError("");
    setSelectedResult(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          system: `You are a forex prop firm research assistant. Search for the latest challenge account options, fees in USD, and any active discount codes for the given prop firm.

Return ONLY a valid JSON object. No markdown, no explanation, no backticks, just raw JSON.
Structure:
{
  "firm": "Firm Name",
  "accounts": [
    {
      "size": "$10,000",
      "feeUSD": 95,
      "discountCode": "SAVE10",
      "discountPct": 10,
      "finalFeeUSD": 85,
      "notes": "2-step evaluation"
    }
  ],
  "website": "https://...",
  "lastChecked": "today"
}

If no discount code found, set discountCode to null, discountPct to 0, finalFeeUSD same as feeUSD.
Include 2-3 account sizes if available.`,
          messages: [{
            role: "user",
            content: `Search for current ${query} prop firm challenge prices, fees and active discount codes as of ${new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}`
          }]
        })
      });

      const data = await response.json();
      const textBlocks = (data.content || []).filter(b => b.type === "text");
      const rawText = textBlocks.map(b => b.text).join("");
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found");
      const parsed = JSON.parse(jsonMatch[0]);
      setResults(parsed);
    } catch (e) {
      setError("Could not fetch data. Try a specific firm name like FTMO or GoatFunded.");
    }
    setLoading(false);
  }

  function handleAdd() {
    if (!selectedResult || !results) return;
    const feeNaira = Math.round(selectedResult.finalFeeUSD * USD_TO_NGN);
    onAdd({
      id: Date.now(),
      name: results.firm + " " + selectedResult.size,
      firm: results.firm,
      accountSize: selectedResult.size,
      targetNaira: feeNaira,
      feeUSD: selectedResult.finalFeeUSD,
      discountCode: selectedResult.discountCode,
      discountPct: selectedResult.discountPct,
      phase: phase,
      custom: true,
      website: results.website
    });
    onClose();
  }

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 100,
      display: "flex", alignItems: "flex-end", justifyContent: "center"
    }}>
      <div style={{
        background: "#13161C", borderRadius: "20px 20px 0 0",
        border: "1px solid rgba(255,255,255,0.08)",
        width: "100%", maxWidth: 480, padding: "24px 20px 40px",
        maxHeight: "90vh", overflowY: "auto"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 800 }}>Add Prop Account</div>
            <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>AI-powered live search</div>
          </div>
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,0.06)", border: "none", color: "#aaa",
            width: 32, height: 32, borderRadius: 8, cursor: "pointer", fontSize: 16
          }}>x</button>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && searchPropFirm()}
            placeholder="e.g. FTMO, GoatFunded, The5ers..."
            style={{
              flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10, padding: "12px 14px", color: "#fff", fontSize: 13,
              fontFamily: "'DM Mono', monospace", outline: "none"
            }}
          />
          <button onClick={searchPropFirm} disabled={loading} style={{
            padding: "12px 16px", borderRadius: 10,
            background: loading ? "#1a1a1a" : "#A78BFA",
            border: "none", color: loading ? "#555" : "#fff",
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: 13, fontFamily: "inherit", fontWeight: 600
          }}>
            {loading ? "..." : "Search"}
          </button>
        </div>

        {loading && (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 12, color: "#555", marginBottom: 8 }}>AI is searching the web...</div>
            <div style={{ fontSize: 11, color: "#333" }}>Fetching latest prices and discount codes</div>
          </div>
        )}

        {error && (
          <div style={{ padding: "12px 14px", background: "rgba(255,107,53,0.08)", border: "1px solid rgba(255,107,53,0.2)", borderRadius: 10, fontSize: 12, color: "#FF6B35" }}>
            {error}
          </div>
        )}

        {results && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontSize: 14, color: "#fff", fontWeight: 600 }}>{results.firm}</div>
              {results.website && (
                <a href={results.website} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: "#A78BFA", textDecoration: "none" }}>Visit site</a>
              )}
            </div>

            <div style={{ fontSize: 10, color: "#555", letterSpacing: 2, marginBottom: 10 }}>SELECT ACCOUNT SIZE</div>

            {(results.accounts || []).map((acc, i) => (
              <div key={i} onClick={() => setSelectedResult(acc)} style={{
                background: selectedResult === acc ? "rgba(167,139,250,0.1)" : "rgba(255,255,255,0.03)",
                border: "1px solid " + (selectedResult === acc ? "#A78BFA" : "rgba(255,255,255,0.07)"),
                borderRadius: 12, padding: "14px", marginBottom: 8, cursor: "pointer"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 14, color: "#fff", fontWeight: 500 }}>{acc.size}</div>
                    {acc.notes && <div style={{ fontSize: 11, color: "#555", marginTop: 3 }}>{acc.notes}</div>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {acc.discountCode && (
                      <div style={{ fontSize: 10, color: "#00E5A0", marginBottom: 4 }}>
                        -{acc.discountPct}% with {acc.discountCode}
                      </div>
                    )}
                    {acc.discountCode && (
                      <div style={{ fontSize: 11, color: "#555", textDecoration: "line-through" }}>${acc.feeUSD}</div>
                    )}
                    <div style={{ fontSize: 15, color: "#FFB800", fontWeight: 600 }}>${acc.finalFeeUSD}</div>
                    <div style={{ fontSize: 11, color: "#555" }}>{formatNaira(Math.round(acc.finalFeeUSD * USD_TO_NGN))}</div>
                  </div>
                </div>
                {acc.discountCode && (
                  <div style={{
                    marginTop: 10, padding: "8px 10px",
                    background: "rgba(0,229,160,0.06)", border: "1px dashed rgba(0,229,160,0.3)",
                    borderRadius: 8, display: "flex", justifyContent: "space-between"
                  }}>
                    <span style={{ fontSize: 11, color: "#00E5A0" }}>Discount code</span>
                    <span style={{ fontSize: 12, color: "#00E5A0", fontWeight: 700, letterSpacing: 1 }}>{acc.discountCode}</span>
                  </div>
                )}
              </div>
            ))}

            {selectedResult && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 10, color: "#555", letterSpacing: 2, marginBottom: 10 }}>ADD TO PHASE</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
                  {Object.entries(PHASE_LABELS).map(([p, label]) => (
                    <button key={p} onClick={() => setPhase(Number(p))} style={{
                      padding: "6px 12px", borderRadius: 8, fontSize: 11,
                      border: "1px solid " + (phase === Number(p) ? PHASE_COLORS[p] : "rgba(255,255,255,0.08)"),
                      background: phase === Number(p) ? PHASE_COLORS[p] + "18" : "rgba(255,255,255,0.03)",
                      color: phase === Number(p) ? PHASE_COLORS[p] : "#555",
                      cursor: "pointer", fontFamily: "inherit"
                    }}>{label.split(" - ")[1] || label}</button>
                  ))}
                </div>
                <button onClick={handleAdd} style={{
                  width: "100%", padding: "14px", borderRadius: 12,
                  background: "linear-gradient(90deg, #A78BFA, #7C3AED)",
                  border: "none", color: "#fff", fontWeight: 700, fontSize: 14,
                  cursor: "pointer", fontFamily: "'Syne', sans-serif", letterSpacing: 0.5
                }}>
                  + Add to My Tracker
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [challenges, setChallenges] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fx_challenges") || "null") || DEFAULT_CHALLENGES; }
    catch { return DEFAULT_CHALLENGES; }
  });
  const [entries, setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fx_entries") || "[]"); } catch { return []; }
  });
  const [selectedChallenge, setSelectedChallenge] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("fx_challenges") || "null");
      return saved ? saved[0] : DEFAULT_CHALLENGES[0];
    } catch { return DEFAULT_CHALLENGES[0]; }
  });
  const [savingsInput, setSavingsInput] = useState("");
  const [payoutInput, setPayoutInput] = useState("");
  const [monthLabel, setMonthLabel] = useState("");
  const [tab, setTab] = useState("tracker");
  const [completedChallenges, setCompletedChallenges] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fx_completed") || "[]"); } catch { return []; }
  });
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => { localStorage.setItem("fx_entries", JSON.stringify(entries)); }, [entries]);
  useEffect(() => { localStorage.setItem("fx_completed", JSON.stringify(completedChallenges)); }, [completedChallenges]);
  useEffect(() => { localStorage.setItem("fx_challenges", JSON.stringify(challenges)); }, [challenges]);

  const totalSaved = entries.reduce((s, e) => s + e.savings + e.payout, 0);
  const progress = Math.min((totalSaved / selectedChallenge.targetNaira) * 100, 100);
  const remaining = Math.max(selectedChallenge.targetNaira - totalSaved, 0);
  const avgMonthly = entries.length > 0 ? entries.reduce((s, e) => s + e.savings + e.payout, 0) / entries.length : 0;
  const monthsLeft = avgMonthly > 0 ? Math.ceil(remaining / avgMonthly) : null;
  const phaseColor = PHASE_COLORS[selectedChallenge.phase] || "#A78BFA";
  const circumference = 2 * Math.PI * 54;
  const strokeDash = circumference - (progress / 100) * circumference;
  const allPhases = [...new Set(challenges.map(c => c.phase))].sort();

  function addEntry() {
    const s = parseFloat(savingsInput) || 0;
    const p = parseFloat(payoutInput) || 0;
    if (s === 0 && p === 0) return;
    const now = new Date();
    const label = monthLabel.trim() || now.toLocaleString("default", { month: "short" }) + " " + now.getFullYear();
    setEntries(prev => [...prev, { id: Date.now(), label, savings: s, payout: p }]);
    setSavingsInput(""); setPayoutInput(""); setMonthLabel("");
  }

  function markComplete() {
    setCompletedChallenges(prev => [...prev, { ...selectedChallenge, completedDate: new Date().toLocaleDateString() }]);
    setEntries([]);
  }

  function addCustomChallenge(challenge) {
    setChallenges(prev => [...prev, challenge]);
    setSelectedChallenge(challenge);
    setTab("tracker");
  }

  function removeCustomChallenge(id) {
    setChallenges(prev => {
      const updated = prev.filter(c => c.id !== id);
      if (selectedChallenge.id === id) setSelectedChallenge(updated[0] || DEFAULT_CHALLENGES[0]);
      return updated;
    });
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#0A0C0F",
      fontFamily: "'DM Mono', 'Fira Mono', 'Courier New', monospace",
      color: "#fff", padding: "0 0 60px"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        input { outline: none; }
        input::placeholder { color: #444; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }
        .fade-in { animation: fadeIn 0.3s ease forwards; }
      `}</style>

      {showSearch && <PropSearchModal onClose={() => setShowSearch(false)} onAdd={addCustomChallenge} />}

      {/* Header */}
      <div style={{ background: "linear-gradient(180deg, #0F1115 0%, #0A0C0F 100%)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "28px 20px 20px" }}>
        <div style={{ maxWidth: 480, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>FOREX GROWTH TRACKER</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Challenge Savings</div>
            <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>Naira to Dollar Prop Journey</div>
          </div>
          <button onClick={() => setShowSearch(true)} style={{
            padding: "10px 14px", borderRadius: 10,
            background: "rgba(167,139,250,0.12)", border: "1px solid rgba(167,139,250,0.3)",
            color: "#A78BFA", cursor: "pointer", fontSize: 12, fontFamily: "inherit", fontWeight: 600
          }}>+ Add Prop</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "16px 20px 0" }}>
        <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 4 }}>
          {["tracker", "log", "milestones"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "8px 0",
              background: tab === t ? "rgba(255,255,255,0.08)" : "none",
              border: "none", color: tab === t ? "#fff" : "#555", borderRadius: 7,
              cursor: "pointer", fontSize: 12, fontFamily: "inherit",
              fontWeight: tab === t ? 500 : 400, textTransform: "capitalize", letterSpacing: 0.5
            }}>{t}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 20px 0" }}>

        {/* TRACKER TAB */}
        {tab === "tracker" && (
          <div className="fade-in">
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 10 }}>TARGET CHALLENGE</div>
              {allPhases.map(phase => (
                <div key={phase} style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 10, color: PHASE_COLORS[phase] || "#A78BFA", letterSpacing: 2, marginBottom: 8, opacity: 0.8 }}>
                    {(PHASE_LABELS[phase] || "CUSTOM").toUpperCase()}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {challenges.filter(c => c.phase === phase).map(c => (
                      <div key={c.id} style={{ position: "relative" }}>
                        <button onClick={() => setSelectedChallenge(c)} style={{
                          padding: "6px 12px", borderRadius: 8, fontSize: 11,
                          border: "1px solid " + (selectedChallenge.id === c.id ? (PHASE_COLORS[phase] || "#A78BFA") : "rgba(255,255,255,0.08)"),
                          background: selectedChallenge.id === c.id ? (PHASE_COLORS[phase] || "#A78BFA") + "18" : "rgba(255,255,255,0.03)",
                          color: selectedChallenge.id === c.id ? (PHASE_COLORS[phase] || "#A78BFA") : "#666",
                          cursor: "pointer", fontFamily: "inherit",
                          paddingRight: c.custom ? "28px" : "12px"
                        }}>{c.name}</button>
                        {c.custom && (
                          <button onClick={() => removeCustomChallenge(c.id)} style={{
                            position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)",
                            background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 11, padding: 0
                          }}>x</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {selectedChallenge.discountCode && (
                <div style={{
                  marginTop: 4, padding: "10px 14px",
                  background: "rgba(0,229,160,0.06)", border: "1px dashed rgba(0,229,160,0.3)",
                  borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                  <span style={{ fontSize: 11, color: "#00E5A0" }}>Active discount code</span>
                  <span style={{ fontSize: 13, color: "#00E5A0", fontWeight: 700, letterSpacing: 2 }}>{selectedChallenge.discountCode}</span>
                </div>
              )}
            </div>

            {/* Progress Ring */}
            <div style={{
              background: "linear-gradient(135deg, #0F1115 0%, #13161C 100%)",
              border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16,
              padding: "24px 20px", marginBottom: 20, textAlign: "center"
            }}>
              <div style={{ position: "relative", width: 130, height: 130, margin: "0 auto 20px" }}>
                <svg width="130" height="130" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="65" cy="65" r="54" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                  <circle cx="65" cy="65" r="54" fill="none" stroke={phaseColor} strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={circumference} strokeDashoffset={strokeDash}
                    style={{ transition: "stroke-dashoffset 0.6s ease" }} />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ fontSize: 22, fontWeight: 600, color: phaseColor, fontFamily: "'Syne', sans-serif" }}>{Math.round(progress)}%</div>
                  <div style={{ fontSize: 10, color: "#555", letterSpacing: 1 }}>FUNDED</div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                {[
                  { label: "SAVED", value: formatNaira(totalSaved), color: "#fff" },
                  { label: "TARGET", value: formatNaira(selectedChallenge.targetNaira), color: "#555" },
                  { label: "REMAINING", value: formatNaira(remaining), color: remaining === 0 ? "#00E5A0" : "#FF6B35" },
                ].map(stat => (
                  <div key={stat.label}>
                    <div style={{ fontSize: 10, color: "#444", letterSpacing: 1.5, marginBottom: 4 }}>{stat.label}</div>
                    <div style={{ fontSize: 13, color: stat.color, fontWeight: 500 }}>{stat.value}</div>
                  </div>
                ))}
              </div>

              {selectedChallenge.feeUSD && (
                <div style={{ marginTop: 12, fontSize: 11, color: "#444" }}>
                  ${selectedChallenge.feeUSD} USD at {USD_TO_NGN}/$ rate
                </div>
              )}

              {monthsLeft !== null && remaining > 0 && (
                <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 10, fontSize: 12, color: "#888" }}>
                  At your pace, ready in <span style={{ color: phaseColor, fontWeight: 600 }}>~{monthsLeft} month{monthsLeft !== 1 ? "s" : ""}</span>
                </div>
              )}

              {remaining === 0 && (
                <button onClick={markComplete} style={{
                  marginTop: 16, width: "100%", padding: "12px", borderRadius: 10,
                  background: "linear-gradient(90deg, #00E5A0, #00b87a)",
                  border: "none", color: "#0A0C0F", fontWeight: 700, fontSize: 14,
                  cursor: "pointer", fontFamily: "'Syne', sans-serif"
                }}>Mark Challenge as Purchased!</button>
              )}
            </div>

            {/* Add Entry */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "18px 16px" }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 14 }}>LOG THIS MONTH</div>
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: "#444", marginBottom: 5, letterSpacing: 1 }}>SAVINGS (NGN)</div>
                  <input value={savingsInput} onChange={e => setSavingsInput(e.target.value)} type="number" placeholder="30000"
                    style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, fontFamily: "inherit" }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: "#FFB800", marginBottom: 5, letterSpacing: 1 }}>PAYOUT (NGN)</div>
                  <input value={payoutInput} onChange={e => setPayoutInput(e.target.value)} type="number" placeholder="20000"
                    style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "10px 12px", color: "#FFB800", fontSize: 13, fontFamily: "inherit" }} />
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 10, color: "#444", marginBottom: 5, letterSpacing: 1 }}>LABEL (optional)</div>
                <input value={monthLabel} onChange={e => setMonthLabel(e.target.value)} placeholder="e.g. April 2026"
                  style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, fontFamily: "inherit" }} />
              </div>
              <button onClick={addEntry} style={{
                width: "100%", padding: "12px", borderRadius: 10, background: "#00E5A0",
                border: "none", color: "#0A0C0F", fontWeight: 700, fontSize: 13,
                cursor: "pointer", fontFamily: "inherit"
              }}>+ Add Entry</button>
            </div>
          </div>
        )}

        {/* LOG TAB */}
        {tab === "log" && (
          <div className="fade-in">
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 16 }}>
              ENTRY HISTORY - {entries.length} RECORD{entries.length !== 1 ? "S" : ""}
            </div>
            {entries.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 20px", color: "#333", fontSize: 13, lineHeight: 1.8 }}>
                No entries yet.<br />Go to Tracker and log your first month.
              </div>
            ) : (
              <>
                {[...entries].reverse().map(e => (
                  <MonthBar key={e.id} month={e} onDelete={() => setEntries(prev => prev.filter(x => x.id !== e.id))} />
                ))}
                <div style={{ marginTop: 16, padding: "14px 16px", background: "rgba(0,229,160,0.06)", border: "1px solid rgba(0,229,160,0.15)", borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: "#555" }}>Total Accumulated</span>
                  <span style={{ fontSize: 16, color: "#00E5A0", fontWeight: 600 }}>{formatNaira(totalSaved)}</span>
                </div>
                {avgMonthly > 0 && (
                  <div style={{ marginTop: 8, padding: "14px 16px", background: "rgba(255,184,0,0.06)", border: "1px solid rgba(255,184,0,0.15)", borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: "#555" }}>Monthly Average</span>
                    <span style={{ fontSize: 14, color: "#FFB800", fontWeight: 600 }}>{formatNaira(Math.round(avgMonthly))}</span>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* MILESTONES TAB */}
        {tab === "milestones" && (
          <div className="fade-in">
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 16 }}>ROADMAP MILESTONES</div>

            {completedChallenges.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 10, color: "#00E5A0", letterSpacing: 2, marginBottom: 10 }}>COMPLETED</div>
                {completedChallenges.map((c, i) => (
                  <div key={i} style={{ background: "rgba(0,229,160,0.06)", border: "1px solid rgba(0,229,160,0.2)", borderRadius: 10, padding: "12px 14px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 13, color: "#00E5A0", fontWeight: 500 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>{c.firm} {c.accountSize}</div>
                    </div>
                    <div style={{ fontSize: 10, color: "#444" }}>{c.completedDate}</div>
                  </div>
                ))}
              </div>
            )}

            {allPhases.map(phase => (
              <div key={phase} style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 10, color: PHASE_COLORS[phase] || "#A78BFA", letterSpacing: 2, marginBottom: 10 }}>
                  {(PHASE_LABELS[phase] || "CUSTOM").toUpperCase()}
                </div>
                {challenges.filter(c => c.phase === phase).map(c => {
                  const isCompleted = completedChallenges.some(x => x.id === c.id);
                  const isCurrent = selectedChallenge.id === c.id;
                  const color = PHASE_COLORS[phase] || "#A78BFA";
                  return (
                    <div key={c.id} style={{
                      background: isCompleted ? "rgba(0,229,160,0.04)" : isCurrent ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
                      border: "1px solid " + (isCompleted ? "rgba(0,229,160,0.2)" : isCurrent ? color + "40" : "rgba(255,255,255,0.06)"),
                      borderRadius: 10, padding: "12px 14px", marginBottom: 8
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <div style={{ fontSize: 13, color: isCompleted ? "#00E5A0" : "#ccc" }}>{c.name}</div>
                            {isCurrent && !isCompleted && (
                              <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: color + "22", color: color, letterSpacing: 1 }}>ACTIVE</span>
                            )}
                            {c.custom && (
                              <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: "rgba(167,139,250,0.15)", color: "#A78BFA", letterSpacing: 1 }}>CUSTOM</span>
                            )}
                          </div>
                          <div style={{ fontSize: 11, color: "#444", marginTop: 2 }}>{c.firm} {c.accountSize}</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 13, color: isCompleted ? "#00E5A0" : color }}>{formatNaira(c.targetNaira)}</div>
                          {c.feeUSD && <div style={{ fontSize: 10, color: "#444", marginTop: 2 }}>${c.feeUSD} USD</div>}
                        </div>
                      </div>
                      {c.discountCode && (
                        <div style={{ marginTop: 8, padding: "6px 10px", background: "rgba(0,229,160,0.06)", border: "1px dashed rgba(0,229,160,0.2)", borderRadius: 6, display: "flex", justifyContent: "space-between" }}>
                          <span style={{ fontSize: 10, color: "#555" }}>Discount</span>
                          <span style={{ fontSize: 10, color: "#00E5A0", fontWeight: 700 }}>{c.discountCode} (-{c.discountPct}%)</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}

            <div style={{ padding: "16px", background: "rgba(255,107,53,0.06)", border: "1px solid rgba(255,107,53,0.2)", borderRadius: 12, marginTop: 8 }}>
              <div style={{ fontSize: 11, color: "#FF6B35", letterSpacing: 2, marginBottom: 8 }}>FINAL GOAL</div>
              <div style={{ fontSize: 16, color: "#fff", fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>$500,000 Funded</div>
              <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>Across multiple dollar prop accounts - 4 to 6 months</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
