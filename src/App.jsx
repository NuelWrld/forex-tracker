import { useState, useEffect } from "react";

const CHALLENGES = [
  { id: 1, name: "GoatFunded $10k", targetNaira: 90000, firm: "GoatFunded", accountSize: "$10,000", phase: 2 },
  { id: 2, name: "MyFundedFX $10k", targetNaira: 82000, firm: "MyFundedFX", accountSize: "$10,000", phase: 2 },
  { id: 3, name: "The5ers Bootcamp", targetNaira: 142000, firm: "The5ers", accountSize: "$6,000", phase: 2 },
  { id: 4, name: "GoatFunded $25k", targetNaira: 195000, firm: "GoatFunded", accountSize: "$25,000", phase: 3 },
  { id: 5, name: "FTMO $25k", targetNaira: 210000, firm: "FTMO", accountSize: "$25,000", phase: 3 },
  { id: 6, name: "FTMO $100k", targetNaira: 750000, firm: "FTMO", accountSize: "$100,000", phase: 4 },
];

const PHASE_LABELS = { 2: "Phase 2 – First Dollar", 3: "Phase 3 – Scaling", 4: "Phase 4 – Big Jump" };
const PHASE_COLORS = { 2: "#00E5A0", 3: "#FFB800", 4: "#FF6B35" };

function formatNaira(val) {
  return "₦" + Number(val).toLocaleString("en-NG");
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
        <button onClick={onDelete} style={{
          background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 16, lineHeight: 1
        }}>×</button>
      </div>
    </div>
  );
}

export default function App() {
  const [entries, setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fx_entries") || "[]"); } catch { return []; }
  });
  const [selectedChallenge, setSelectedChallenge] = useState(CHALLENGES[0]);
  const [savingsInput, setSavingsInput] = useState("");
  const [payoutInput, setPayoutInput] = useState("");
  const [monthLabel, setMonthLabel] = useState("");
  const [tab, setTab] = useState("tracker");
  const [completedChallenges, setCompletedChallenges] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fx_completed") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("fx_entries", JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem("fx_completed", JSON.stringify(completedChallenges));
  }, [completedChallenges]);

  const totalSaved = entries.reduce((s, e) => s + e.savings + e.payout, 0);
  const progress = Math.min((totalSaved / selectedChallenge.targetNaira) * 100, 100);
  const remaining = Math.max(selectedChallenge.targetNaira - totalSaved, 0);

  const avgMonthly = entries.length > 0
    ? entries.reduce((s, e) => s + e.savings + e.payout, 0) / entries.length
    : 0;
  const monthsLeft = avgMonthly > 0 ? Math.ceil(remaining / avgMonthly) : null;

  function addEntry() {
    const s = parseFloat(savingsInput) || 0;
    const p = parseFloat(payoutInput) || 0;
    if (s === 0 && p === 0) return;
    const now = new Date();
    const label = monthLabel.trim() || `${now.toLocaleString("default", { month: "short" })} ${now.getFullYear()}`;
    setEntries(prev => [...prev, { id: Date.now(), label, savings: s, payout: p }]);
    setSavingsInput(""); setPayoutInput(""); setMonthLabel("");
  }

  function markComplete() {
    setCompletedChallenges(prev => [...prev, { ...selectedChallenge, completedDate: new Date().toLocaleDateString() }]);
    setEntries([]);
  }

  const circumference = 2 * Math.PI * 54;
  const strokeDash = circumference - (progress / 100) * circumference;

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
        .tab-btn { transition: all 0.2s; }
        .tab-btn:hover { color: #fff !important; }
        .add-btn:hover { background: #00c98a !important; }
        .complete-btn:hover { opacity: 0.85; }
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.5 } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }
        .fade-in { animation: fadeIn 0.3s ease forwards; }
      `}</style>

      {/* Header */}
      <div style={{
        background: "linear-gradient(180deg, #0F1115 0%, #0A0C0F 100%)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "28px 20px 20px"
      }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>
            FOREX GROWTH TRACKER
          </div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>
            Challenge Savings
          </div>
          <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>Naira → Dollar Prop Journey</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "16px 20px 0" }}>
        <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 4 }}>
          {["tracker", "log", "milestones"].map(t => (
            <button key={t} className="tab-btn" onClick={() => setTab(t)} style={{
              flex: 1, padding: "8px 0", background: tab === t ? "rgba(255,255,255,0.08)" : "none",
              border: "none", color: tab === t ? "#fff" : "#555", borderRadius: 7,
              cursor: "pointer", fontSize: 12, fontFamily: "inherit", fontWeight: tab === t ? 500 : 400,
              textTransform: "capitalize", letterSpacing: 0.5
            }}>{t}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 20px 0" }}>

        {/* TRACKER TAB */}
        {tab === "tracker" && (
          <div className="fade-in">
            {/* Challenge Selector */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 8 }}>TARGET CHALLENGE</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {Object.entries(PHASE_LABELS).map(([phase, label]) => (
                  <div key={phase}>
                    <div style={{ fontSize: 10, color: PHASE_COLORS[phase], letterSpacing: 2, marginBottom: 6, opacity: 0.8 }}>{label.toUpperCase()}</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {CHALLENGES.filter(c => c.phase == phase).map(c => (
                        <button key={c.id} onClick={() => setSelectedChallenge(c)} style={{
                          padding: "6px 12px", borderRadius: 8, fontSize: 11,
                          border: `1px solid ${selectedChallenge.id === c.id ? PHASE_COLORS[phase] : "rgba(255,255,255,0.08)"}`,
                          background: selectedChallenge.id === c.id ? `${PHASE_COLORS[phase]}18` : "rgba(255,255,255,0.03)",
                          color: selectedChallenge.id === c.id ? PHASE_COLORS[phase] : "#666",
                          cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s"
                        }}>{c.name}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress Ring + Stats */}
            <div style={{
              background: "linear-gradient(135deg, #0F1115 0%, #13161C 100%)",
              border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16,
              padding: "24px 20px", marginBottom: 20, textAlign: "center"
            }}>
              <div style={{ position: "relative", width: 130, height: 130, margin: "0 auto 20px" }}>
                <svg width="130" height="130" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="65" cy="65" r="54" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                  <circle cx="65" cy="65" r="54" fill="none"
                    stroke={PHASE_COLORS[selectedChallenge.phase]}
                    strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDash}
                    style={{ transition: "stroke-dashoffset 0.6s ease" }}
                  />
                </svg>
                <div style={{
                  position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center"
                }}>
                  <div style={{ fontSize: 22, fontWeight: 600, color: PHASE_COLORS[selectedChallenge.phase], fontFamily: "'Syne', sans-serif" }}>
                    {Math.round(progress)}%
                  </div>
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

              {monthsLeft !== null && remaining > 0 && (
                <div style={{
                  marginTop: 16, padding: "10px 14px", background: "rgba(255,255,255,0.03)",
                  borderRadius: 10, fontSize: 12, color: "#888"
                }}>
                  At your current pace → ready in <span style={{ color: PHASE_COLORS[selectedChallenge.phase], fontWeight: 600 }}>
                    ~{monthsLeft} month{monthsLeft !== 1 ? "s" : ""}
                  </span>
                </div>
              )}

              {remaining === 0 && (
                <button className="complete-btn" onClick={markComplete} style={{
                  marginTop: 16, width: "100%", padding: "12px", borderRadius: 10,
                  background: "linear-gradient(90deg, #00E5A0, #00b87a)",
                  border: "none", color: "#0A0C0F", fontWeight: 700, fontSize: 14,
                  cursor: "pointer", fontFamily: "'Syne', sans-serif", letterSpacing: 0.5
                }}>
                  ✓ Mark Challenge as Purchased!
                </button>
              )}
            </div>

            {/* Add Entry */}
            <div style={{
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 16, padding: "18px 16px"
            }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 14 }}>LOG THIS MONTH</div>
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: "#444", marginBottom: 5, letterSpacing: 1 }}>SAVINGS (₦)</div>
                  <input value={savingsInput} onChange={e => setSavingsInput(e.target.value)}
                    type="number" placeholder="30000"
                    style={{
                      width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, fontFamily: "inherit"
                    }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: "#FFB800", marginBottom: 5, letterSpacing: 1 }}>PAYOUT (₦)</div>
                  <input value={payoutInput} onChange={e => setPayoutInput(e.target.value)}
                    type="number" placeholder="20000"
                    style={{
                      width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 8, padding: "10px 12px", color: "#FFB800", fontSize: 13, fontFamily: "inherit"
                    }} />
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 10, color: "#444", marginBottom: 5, letterSpacing: 1 }}>LABEL (optional)</div>
                <input value={monthLabel} onChange={e => setMonthLabel(e.target.value)}
                  placeholder="e.g. April 2026"
                  style={{
                    width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, fontFamily: "inherit"
                  }} />
              </div>
              <button className="add-btn" onClick={addEntry} style={{
                width: "100%", padding: "12px", borderRadius: 10,
                background: "#00E5A0", border: "none", color: "#0A0C0F",
                fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit", letterSpacing: 0.5
              }}>
                + Add Entry
              </button>
            </div>
          </div>
        )}

        {/* LOG TAB */}
        {tab === "log" && (
          <div className="fade-in">
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 16 }}>
              ENTRY HISTORY — {entries.length} RECORD{entries.length !== 1 ? "S" : ""}
            </div>
            {entries.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "48px 20px",
                color: "#333", fontSize: 13, lineHeight: 1.8
              }}>
                No entries yet.<br />Go to Tracker and log your first month.
              </div>
            ) : (
              <>
                {[...entries].reverse().map(e => (
                  <MonthBar key={e.id} month={e} onDelete={() => setEntries(prev => prev.filter(x => x.id !== e.id))} />
                ))}
                <div style={{
                  marginTop: 16, padding: "14px 16px",
                  background: "rgba(0,229,160,0.06)", border: "1px solid rgba(0,229,160,0.15)",
                  borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                  <span style={{ fontSize: 12, color: "#555" }}>Total Accumulated</span>
                  <span style={{ fontSize: 16, color: "#00E5A0", fontWeight: 600 }}>{formatNaira(totalSaved)}</span>
                </div>
                {avgMonthly > 0 && (
                  <div style={{
                    marginTop: 8, padding: "14px 16px",
                    background: "rgba(255,184,0,0.06)", border: "1px solid rgba(255,184,0,0.15)",
                    borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center"
                  }}>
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
                <div style={{ fontSize: 10, color: "#00E5A0", letterSpacing: 2, marginBottom: 10 }}>✓ COMPLETED</div>
                {completedChallenges.map((c, i) => (
                  <div key={i} style={{
                    background: "rgba(0,229,160,0.06)", border: "1px solid rgba(0,229,160,0.2)",
                    borderRadius: 10, padding: "12px 14px", marginBottom: 8,
                    display: "flex", justifyContent: "space-between", alignItems: "center"
                  }}>
                    <div>
                      <div style={{ fontSize: 13, color: "#00E5A0", fontWeight: 500 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>{c.firm} · {c.accountSize}</div>
                    </div>
                    <div style={{ fontSize: 10, color: "#444" }}>{c.completedDate}</div>
                  </div>
                ))}
              </div>
            )}

            {[2, 3, 4].map(phase => (
              <div key={phase} style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 10, color: PHASE_COLORS[phase], letterSpacing: 2, marginBottom: 10 }}>
                  {PHASE_LABELS[phase].toUpperCase()}
                </div>
                {CHALLENGES.filter(c => c.phase === phase).map(c => {
                  const isCompleted = completedChallenges.some(x => x.id === c.id);
                  const isCurrent = selectedChallenge.id === c.id;
                  return (
                    <div key={c.id} style={{
                      background: isCompleted ? "rgba(0,229,160,0.04)" : isCurrent ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
                      border: `1px solid ${isCompleted ? "rgba(0,229,160,0.2)" : isCurrent ? `${PHASE_COLORS[phase]}40` : "rgba(255,255,255,0.06)"}`,
                      borderRadius: 10, padding: "12px 14px", marginBottom: 8,
                      display: "flex", justifyContent: "space-between", alignItems: "center"
                    }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ fontSize: 13, color: isCompleted ? "#00E5A0" : "#ccc" }}>{c.name}</div>
                          {isCurrent && !isCompleted && (
                            <span style={{
                              fontSize: 9, padding: "2px 6px", borderRadius: 4,
                              background: `${PHASE_COLORS[phase]}22`, color: PHASE_COLORS[phase], letterSpacing: 1
                            }}>ACTIVE</span>
                          )}
                          {isCompleted && <span style={{ fontSize: 12 }}>✓</span>}
                        </div>
                        <div style={{ fontSize: 11, color: "#444", marginTop: 2 }}>{c.firm} · {c.accountSize}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 13, color: isCompleted ? "#00E5A0" : PHASE_COLORS[phase] }}>{formatNaira(c.targetNaira)}</div>
                        <div style={{ fontSize: 10, color: "#444", marginTop: 2 }}>challenge fee</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            <div style={{
              padding: "16px", background: "rgba(255,107,53,0.06)",
              border: "1px solid rgba(255,107,53,0.2)", borderRadius: 12, marginTop: 8
            }}>
              <div style={{ fontSize: 11, color: "#FF6B35", letterSpacing: 2, marginBottom: 8 }}>FINAL GOAL</div>
              <div style={{ fontSize: 16, color: "#fff", fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>$500,000 Funded</div>
              <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>Across multiple dollar prop accounts · 4–6 months</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
