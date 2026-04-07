"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { matieres } from "@/lib/matieres";

export default function HomePage() {
  const router = useRouter();
  const [pseudo, setPseudo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedMatiere, setSelectedMatiere] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleStart = () => {
    if (!pseudo.trim()) { setError("Entre ton pseudo pour commencer !"); return; }
    if (!password.trim()) { setError("Entre un mot de passe pour protéger ton score !"); return; }
    if (password.trim().length < 4) { setError("Mot de passe trop court (4 caractères minimum) !"); return; }
    if (!selectedMatiere) { setError("Choisis une matière !"); return; }
    setError("");
    const params = new URLSearchParams({ pseudo: pseudo.trim(), matiere: selectedMatiere, password: password.trim() });
    router.push(`/quiz?${params.toString()}`);
  };

  const inputStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid var(--border)",
    color: "var(--text)",
    fontFamily: "var(--font-body)",
    fontSize: "clamp(14px, 4vw, 16px)",
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = "var(--blue-light)";
    e.target.style.boxShadow = "0 0 0 3px rgba(96,165,250,0.15)";
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = "var(--border)";
    e.target.style.boxShadow = "none";
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 py-8"
      style={{ background: "var(--bg)" }}>

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute rounded-full animate-float"
          style={{
            width: "clamp(200px, 50vw, 500px)", height: "clamp(200px, 50vw, 500px)",
            background: "radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)",
            top: "-80px", left: "-80px", animationDuration: "9s",
          }} />
        <div className="absolute rounded-full animate-float"
          style={{
            width: "clamp(150px, 40vw, 400px)", height: "clamp(150px, 40vw, 400px)",
            background: "radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)",
            bottom: "-60px", right: "-60px", animationDuration: "11s", animationDelay: "2s",
          }} />
      </div>

      <div className="relative z-10 w-full max-w-xl animate-slide-up">

        {/* Header */}
        <div className="text-center mb-6 sm:mb-10">
          <div className="inline-flex items-center justify-center rounded-2xl mb-4 glow-blue"
            style={{
              width: "clamp(56px, 15vw, 80px)", height: "clamp(56px, 15vw, 80px)",
              background: "linear-gradient(135deg, #1D4ED8, #3B82F6)",
            }}>
            <span style={{ fontSize: "clamp(24px, 6vw, 36px)" }}>⚡</span>
          </div>
          <h1 className="font-bold text-gradient mb-1"
            style={{ fontSize: "clamp(32px, 8vw, 52px)", letterSpacing: "-1px" }}>
            BacForce
          </h1>
          <p style={{ color: "var(--muted)", fontSize: "clamp(12px, 3.5vw, 15px)" }}>
            Révision Terminale • Questions niveau Bac générées par IA 🎯
          </p>
        </div>

        {/* Card */}
        <div className="glass-card glow-blue" style={{ padding: "clamp(20px, 5vw, 32px)" }}>

          {/* Pseudo */}
          <div className="mb-4">
            <label className="block mb-2 text-xs font-semibold tracking-widest uppercase"
              style={{ color: "var(--muted)" }}>Ton pseudo</label>
            <input type="text" value={pseudo}
              onChange={(e) => { setPseudo(e.target.value); setError(""); }}
              placeholder="Ex: Mandiaye_Force" maxLength={20}
              className="w-full rounded-xl px-4 py-3 outline-none transition-all"
              style={inputStyle} onFocus={handleFocus} onBlur={handleBlur}
              onKeyDown={(e) => e.key === "Enter" && handleStart()} />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block mb-2 text-xs font-semibold tracking-widest uppercase"
              style={{ color: "var(--muted)" }}>
              Mot de passe{" "}
              <span style={{ color: "var(--blue-light)", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
                (protège ton score)
              </span>
            </label>
            <div className="relative">
              <input type={showPassword ? "text" : "password"} value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="Min. 4 caractères" maxLength={30}
                className="w-full rounded-xl px-4 py-3 outline-none transition-all"
                style={{ ...inputStyle, paddingRight: "48px" }}
                onFocus={handleFocus} onBlur={handleBlur}
                onKeyDown={(e) => e.key === "Enter" && handleStart()} />
              <button type="button" onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-75"
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)" }}>
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
            <p className="mt-2" style={{ color: "var(--muted)", fontSize: "clamp(10px, 3vw, 12px)" }}>
              🔒 Ton pseudo est unique — le mot de passe t'appartient.
            </p>
          </div>

          {/* Matieres */}
          <div className="mb-6">
            <label className="block mb-3 text-xs font-semibold tracking-widest uppercase"
              style={{ color: "var(--muted)" }}>Choisis ta matière</label>
            <div className="grid gap-2 sm:gap-3"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 160px), 1fr))" }}>
              {matieres.map((m) => (
                <button key={m.id} onClick={() => { setSelectedMatiere(m.id); setError(""); }}
                  className="text-left rounded-2xl transition-all cursor-pointer"
                  style={{
                    padding: "clamp(10px, 3vw, 14px)",
                    background: selectedMatiere === m.id ? `linear-gradient(135deg, ${m.color}22, ${m.color}44)` : "rgba(255,255,255,0.03)",
                    border: selectedMatiere === m.id ? `1.5px solid ${m.color}` : "1.5px solid var(--border)",
                    boxShadow: selectedMatiere === m.id ? `0 0 20px ${m.color}33` : "none",
                    transform: selectedMatiere === m.id ? "scale(1.02)" : "scale(1)",
                  }}>
                  <div className="flex items-center gap-2">
                    <span style={{ fontSize: "clamp(16px, 4vw, 22px)" }}>{m.emoji}</span>
                    <div>
                      <div className="font-semibold" style={{ color: "var(--text)", fontSize: "clamp(11px, 3vw, 13px)" }}>
                        {m.name}
                      </div>
                      <div className="hidden sm:block mt-0.5" style={{ color: "var(--muted)", fontSize: "10px" }}>
                        {m.description}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl animate-slide-down"
              style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#FCA5A5", fontSize: "clamp(12px, 3.5vw, 14px)" }}>
              ⚠️ {error}
            </div>
          )}

          <button onClick={handleStart} className="w-full btn-primary text-center"
            style={{ fontSize: "clamp(14px, 4vw, 17px)", padding: "clamp(12px, 3.5vw, 15px) 24px" }}>
            Lancer la révision ⚡
          </button>

          <div className="text-center mt-4">
            <a href="/leaderboard" className="inline-flex items-center gap-2 transition-opacity hover:opacity-75"
              style={{ color: "var(--gold)", fontSize: "clamp(12px, 3.5vw, 14px)" }}>
              🏆 Voir le classement
            </a>
          </div>
        </div>

        <p className="text-center mt-4" style={{ color: "var(--muted)", fontSize: "clamp(10px, 3vw, 12px)" }}>
          Questions générées par IA • Groq LLaMA 3 • Niveau Terminale
        </p>
      </div>
    </div>
  );
}
