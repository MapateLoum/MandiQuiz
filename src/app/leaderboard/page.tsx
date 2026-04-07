"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { matieres, getMatiere } from "@/lib/matieres";

interface Score {
  id: string;
  pseudo: string;
  matiere: string;
  points: number;
  total: number;
  createdAt: string;
}

export default function LeaderboardPage() {
  const router = useRouter();
  const [scores, setScores] = useState<Score[]>([]);
  const [selectedMatiere, setSelectedMatiere] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = selectedMatiere ? `/api/scores?matiere=${selectedMatiere}` : "/api/scores";
    fetch(url)
      .then((r) => r.json())
      .then((data) => { setScores(data.scores || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [selectedMatiere]);

  const medals = ["🥇", "🥈", "🥉"];
  const getMentionColor = (points: number, total: number) => {
    const pct = (points / total) * 100;
    if (pct >= 80) return "#10B981";
    if (pct >= 60) return "var(--blue-light)";
    if (pct >= 40) return "var(--gold)";
    return "#EF4444";
  };

  return (
    <div className="min-h-screen p-4 py-8" style={{ background: "var(--bg)" }}>
      <div className="max-w-2xl mx-auto">

        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.push("/")}
            style={{ color: "var(--muted)", background: "none", border: "none", cursor: "pointer", fontSize: "14px" }}>
            ← Retour
          </button>
          <h1 className="font-bold text-gradient" style={{ fontSize: "clamp(22px, 6vw, 32px)" }}>
            🏆 Classement
          </h1>
        </div>

        {/* Filtre matières */}
        <div className="flex gap-2 flex-wrap mb-6">
          <button onClick={() => setSelectedMatiere("")}
            className="rounded-full px-4 py-2 text-sm font-semibold transition-all"
            style={{
              background: !selectedMatiere ? "linear-gradient(135deg, #1D4ED8, #3B82F6)" : "rgba(255,255,255,0.05)",
              border: !selectedMatiere ? "none" : "1px solid var(--border)",
              color: !selectedMatiere ? "white" : "var(--muted)",
            }}>
            Toutes
          </button>
          {matieres.map((m) => (
            <button key={m.id} onClick={() => setSelectedMatiere(m.id)}
              className="rounded-full px-3 py-2 text-sm font-semibold transition-all"
              style={{
                background: selectedMatiere === m.id ? `linear-gradient(135deg, ${m.color}88, ${m.color})` : "rgba(255,255,255,0.05)",
                border: selectedMatiere === m.id ? "none" : "1px solid var(--border)",
                color: selectedMatiere === m.id ? "white" : "var(--muted)",
              }}>
              {m.emoji} {m.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12" style={{ color: "var(--muted)" }}>Chargement...</div>
        ) : scores.length === 0 ? (
          <div className="glass-card text-center py-12">
            <p style={{ fontSize: "48px" }}>📚</p>
            <p className="mt-3" style={{ color: "var(--muted)" }}>Aucun score pour l'instant. Sois le premier !</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {scores.map((score, i) => {
              const m = getMatiere(score.matiere);
              const pct = Math.round((score.points / score.total) * 100);
              const date = new Date(score.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
              return (
                <div key={score.id} className="glass-card flex items-center gap-3"
                  style={{ padding: "clamp(12px, 4vw, 18px)", border: i === 0 ? "1px solid rgba(245,158,11,0.4)" : "1px solid var(--border)" }}>
                  <div className="flex-shrink-0 w-8 text-center">
                    {i < 3 ? (
                      <span style={{ fontSize: "20px" }}>{medals[i]}</span>
                    ) : (
                      <span style={{ color: "var(--muted)", fontWeight: 700, fontSize: "14px" }}>#{i + 1}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-center rounded-xl"
                    style={{ width: "36px", height: "36px", background: `${m?.color}22`, border: `1px solid ${m?.color}44`, fontSize: "18px", flexShrink: 0 }}>
                    {m?.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold truncate" style={{ color: "var(--text)", fontSize: "clamp(13px, 4vw, 15px)" }}>
                      {score.pseudo}
                    </p>
                    <p style={{ color: "var(--muted)", fontSize: "11px" }}>{m?.name} · {date}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold" style={{ color: getMentionColor(score.points, score.total), fontSize: "clamp(14px, 4vw, 17px)" }}>
                      {score.points}/{score.total}
                    </p>
                    <p style={{ color: "var(--muted)", fontSize: "11px" }}>{pct}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
