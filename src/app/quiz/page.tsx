"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Question } from "@/lib/groq";
import { getMatiere } from "@/lib/matieres";

type GameState = "loading" | "playing" | "result";
type AnswerState = "idle" | "correct" | "wrong";

const TIMER_SECONDS = 45;

function QuizGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pseudo = searchParams.get("pseudo") || "Élève";
  const password = searchParams.get("password") || "";
  const matiereId = searchParams.get("matiere") || "";
  const matiere = getMatiere(matiereId);

  const [gameState, setGameState] = useState<GameState>("loading");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [loadError, setLoadError] = useState("");
  const [wrongAnswers, setWrongAnswers] = useState<number[]>([]);
  const [scoresSaved, setScoresSaved] = useState(false);
  const [showExplication, setShowExplication] = useState(false);

  const [showConflictModal, setShowConflictModal] = useState(false);
  const [existingScore, setExistingScore] = useState<{ points: number; total: number } | null>(null);
  const [pendingScore, setPendingScore] = useState<number | null>(null);
  const [saveError, setSaveError] = useState("");

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const answeredRef = useRef(false);
  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (!matiereId || !matiere) { router.push("/"); return; }
    fetch(`/api/questions?matiere=${matiereId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setQuestions(data.questions);
        setGameState("playing");
      })
      .catch((err) => { console.error(err); setLoadError("Erreur lors de la génération des questions. Réessaie !"); });
  }, [matiereId, matiere, router]);

  const saveScore = useCallback(async (finalScore: number, overwrite = false) => {
    if (scoresSaved && !overwrite) return;
    setScoresSaved(true);
    setSaveError("");
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pseudo, matiere: matiereId, points: finalScore, total: questions.length, password, overwrite }),
      });
      const data = await res.json();
      if (res.status === 401) { setSaveError("Mot de passe incorrect. Score non enregistré."); setScoresSaved(false); return; }
      if (res.status === 409 && data.conflict) {
        setExistingScore(data.existing); setPendingScore(finalScore);
        setShowConflictModal(true); setScoresSaved(false);
      }
    } catch (e) { console.error("Erreur sauvegarde:", e); }
  }, [pseudo, password, matiereId, questions.length, scoresSaved]);

  const handleOverwrite = async () => { setShowConflictModal(false); if (pendingScore !== null) await saveScore(pendingScore, true); };
  const handleKeepOld = () => { setShowConflictModal(false); setScoresSaved(true); };

  const goNext = useCallback((finalScore: number) => {
    answeredRef.current = false;
    setShowExplication(false);
    if (currentIndex + 1 >= questions.length) {
      saveScore(finalScore); setGameState("result");
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null); setAnswerState("idle"); setTimeLeft(TIMER_SECONDS);
    }
  }, [currentIndex, questions.length, saveScore]);

  const handleAnswer = useCallback((option: string) => {
    if (answeredRef.current || answerState !== "idle") return;
    answeredRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    setSelectedOption(option);
    const isCorrect = option === currentQuestion.answer;
    let newScore = score;
    if (isCorrect) { setAnswerState("correct"); newScore = score + 1; setScore(newScore); }
    else { setAnswerState("wrong"); setWrongAnswers((w) => [...w, currentIndex]); }
    setShowExplication(true);
    setTimeout(() => goNext(newScore), 6000);
  }, [answerState, currentQuestion, score, currentIndex, goNext]);

  useEffect(() => {
    if (gameState !== "playing" || answerState !== "idle") return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          if (!answeredRef.current) {
            answeredRef.current = true;
            setAnswerState("wrong"); setWrongAnswers((w) => [...w, currentIndex]);
            setShowExplication(true);
            setTimeout(() => goNext(score), 6000);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState, currentIndex, answerState, goNext, score, currentQuestion]);

  const timerPct = (timeLeft / TIMER_SECONDS) * 100;
  const timerColor = timeLeft > 20 ? "var(--blue-light)" : timeLeft > 10 ? "var(--gold)" : "#EF4444";
  const optionLabels = ["A", "B", "C", "D"];

  const ConflictModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}>
      <div className="glass-card w-full max-w-sm text-center animate-pop"
        style={{ padding: "clamp(24px, 6vw, 36px)" }}>
        <div style={{ fontSize: "48px" }} className="mb-3">⚠️</div>
        <h3 className="font-bold mb-2" style={{ color: "var(--text)", fontSize: "clamp(16px, 5vw, 20px)" }}>
          Score existant
        </h3>
        <p style={{ color: "var(--muted)", fontSize: "clamp(12px, 3.5vw, 14px)" }} className="mb-3">
          Tu as déjà un score en <strong style={{ color: "var(--text)" }}>{matiere?.name}</strong>.
        </p>
        {existingScore && (
          <div className="rounded-xl py-2 px-4 mb-2 inline-block"
            style={{ background: "rgba(59,130,246,0.15)", border: "1px solid var(--border)" }}>
            <span style={{ color: "var(--blue-light)", fontWeight: 700, fontSize: "clamp(14px, 4vw, 18px)" }}>
              Ancien : {existingScore.points}/{existingScore.total}
            </span>
          </div>
        )}
        {pendingScore !== null && (
          <p style={{ color: "var(--muted)", fontSize: "13px" }} className="mb-5">
            Nouveau : <strong style={{ color: pendingScore > (existingScore?.points ?? 0) ? "#10B981" : "#EF4444" }}>
              {pendingScore}/{questions.length}
            </strong>
          </p>
        )}
        <div className="flex flex-col gap-2">
          <button onClick={handleOverwrite} className="btn-primary w-full"
            style={{ padding: "clamp(10px, 3vw, 13px)", fontSize: "clamp(13px, 4vw, 15px)" }}>
            🔄 Écraser avec le nouveau
          </button>
          <button onClick={handleKeepOld} className="btn-secondary w-full"
            style={{ padding: "clamp(10px, 3vw, 13px)", fontSize: "clamp(13px, 4vw, 15px)" }}>
            Garder l'ancien
          </button>
        </div>
      </div>
    </div>
  );

  if (gameState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "var(--bg)" }}>
        <div className="text-center animate-fade-in w-full max-w-sm">
          <div className="rounded-2xl mx-auto mb-6 flex items-center justify-center animate-pulse-slow glow-blue"
            style={{ width: "80px", height: "80px", background: "linear-gradient(135deg, #1D4ED8, #3B82F6)" }}>
            <span style={{ fontSize: "36px" }}>{matiere?.emoji || "⚡"}</span>
          </div>
          {loadError ? (
            <>
              <p className="text-red-400 mb-4">{loadError}</p>
              <button onClick={() => router.push("/")} className="btn-primary px-6 py-3">← Retour</button>
            </>
          ) : (
            <>
              <h2 className="font-bold mb-2" style={{ color: "var(--text)", fontSize: "clamp(18px, 5vw, 24px)" }}>
                Génération des questions...
              </h2>
              <p style={{ color: "var(--muted)", fontSize: "clamp(12px, 3.5vw, 14px)" }}>
                Questions niveau Bac en {matiere?.name} en cours ✨
              </p>
              <div className="flex justify-center gap-1.5 mt-6">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 rounded-full"
                    style={{ background: "var(--blue-light)", animation: `pulse 1s ease-in-out ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (gameState === "result") {
    const pct = Math.round((score / questions.length) * 100);
    const medal = score === questions.length ? "🏆" : score >= 8 ? "🥇" : score >= 6 ? "🥈" : score >= 4 ? "🥉" : "💪";
    const mention = score === questions.length ? "Très Bien !" : score >= 8 ? "Bien !" : score >= 6 ? "Assez Bien !" : score >= 4 ? "Passable" : "À retravailler";
    const mentionColor = score >= 8 ? "#10B981" : score >= 6 ? "var(--blue-light)" : score >= 4 ? "var(--gold)" : "#EF4444";

    return (
      <div className="min-h-screen flex items-center justify-center p-4 py-8" style={{ background: "var(--bg)" }}>
        {showConflictModal && <ConflictModal />}
        <div className="relative z-10 w-full max-w-md text-center animate-pop">
          <div className="glass-card glow-blue" style={{ padding: "clamp(24px, 6vw, 40px)" }}>
            <div className="mb-4" style={{ fontSize: "clamp(48px, 15vw, 64px)" }}>{medal}</div>
            <h2 className="font-bold mb-1 text-gradient" style={{ fontSize: "clamp(22px, 6vw, 30px)" }}>{pseudo}</h2>
            <div className="inline-block px-4 py-1 rounded-full mb-4"
              style={{ background: `${mentionColor}22`, border: `1px solid ${mentionColor}44` }}>
              <span style={{ color: mentionColor, fontWeight: 700, fontSize: "clamp(13px, 4vw, 16px)" }}>{mention}</span>
            </div>

            {saveError && (
              <div className="mb-4 px-4 py-3 rounded-xl"
                style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#FCA5A5", fontSize: "13px" }}>
                ⚠️ {saveError}
              </div>
            )}

            <div className="relative mx-auto mb-5" style={{ width: "clamp(110px, 35vw, 140px)", height: "clamp(110px, 35vw, 140px)" }}>
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(59,130,246,0.15)" strokeWidth="10" />
                <circle cx="60" cy="60" r="52" fill="none"
                  stroke={score >= 8 ? "#10B981" : score >= 6 ? "var(--blue-light)" : score >= 4 ? "var(--gold)" : "#EF4444"}
                  strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 52}`}
                  strokeDashoffset={`${2 * Math.PI * 52 * (1 - pct / 100)}`}
                  style={{ transition: "stroke-dashoffset 1s ease" }} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-bold text-gradient" style={{ fontSize: "clamp(24px, 7vw, 36px)" }}>
                  {score}/{questions.length}
                </span>
                <span style={{ color: "var(--muted)", fontSize: "13px" }}>{pct}%</span>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5"
              style={{ background: "rgba(59,130,246,0.15)", border: "1px solid var(--border)" }}>
              <span style={{ fontSize: "16px" }}>{matiere?.emoji}</span>
              <span style={{ color: "var(--text)", fontSize: "14px", fontWeight: 600 }}>{matiere?.name}</span>
              {wrongAnswers.length > 0 && (
                <span className="px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(239,68,68,0.2)", color: "#FCA5A5", fontSize: "12px" }}>
                  {wrongAnswers.length} erreur{wrongAnswers.length > 1 ? "s" : ""}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:gap-3">
              <button
                onClick={() => { const p = new URLSearchParams({ pseudo, matiere: matiereId, password }); window.location.href = `/quiz?${p.toString()}`; }}
                className="btn-primary w-full"
                style={{ fontSize: "clamp(13px, 4vw, 16px)", padding: "clamp(11px, 3vw, 14px)" }}>
                🔄 Rejouer cette matière
              </button>
              <button onClick={() => router.push("/leaderboard")} className="btn-secondary w-full"
                style={{ fontSize: "clamp(13px, 4vw, 15px)", padding: "clamp(11px, 3vw, 14px)", color: "var(--gold)", borderColor: "rgba(245,158,11,0.3)", background: "rgba(245,158,11,0.1)" }}>
                🏆 Voir le classement
              </button>
              <button onClick={() => router.push("/")}
                className="w-full transition-opacity hover:opacity-75"
                style={{ color: "var(--muted)", background: "none", border: "none", cursor: "pointer", fontSize: "14px" }}>
                ← Changer de matière
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-3 sm:p-4 py-6"
      style={{ background: "var(--bg)" }}>
      <div className="relative z-10 w-full max-w-lg">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 gap-2 animate-slide-down">
          <button onClick={() => router.push("/")}
            style={{ color: "var(--muted)", background: "none", border: "none", cursor: "pointer", fontSize: "14px" }}>
            ← Quitter
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
            <span>{matiere?.emoji}</span>
            <span style={{ color: "var(--text)", fontSize: "13px", fontWeight: 600 }}>{matiere?.name}</span>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)" }}>
            <span style={{ fontSize: "13px" }}>⭐</span>
            <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: "14px" }}>{score}</span>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-3 animate-fade-in">
          <div className="flex justify-between mb-1.5" style={{ color: "var(--muted)", fontSize: "12px" }}>
            <span>Question {currentIndex + 1}/{questions.length}</span>
            <span>{questions.length - currentIndex - 1} restantes</span>
          </div>
          <div className="w-full rounded-full" style={{ height: "5px", background: "rgba(255,255,255,0.06)" }}>
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%`, background: "linear-gradient(90deg, #1D4ED8, #60A5FA)" }} />
          </div>
        </div>

        {/* Timer */}
        <div className="mb-4 animate-fade-in">
          <div className="flex justify-between mb-1" style={{ color: "var(--muted)", fontSize: "12px" }}>
            <span>⏱ Temps restant</span>
            <span style={{ color: timerColor, fontWeight: 700 }}>{timeLeft}s</span>
          </div>
          <div className="w-full rounded-full" style={{ height: "6px", background: "rgba(255,255,255,0.06)" }}>
            <div className="h-full rounded-full transition-all duration-1000"
              style={{ width: `${timerPct}%`, background: timerColor }} />
          </div>
        </div>

        {/* Question */}
        <div key={currentIndex} className="glass-card glow-blue mb-3 animate-slide-up"
          style={{ padding: "clamp(16px, 5vw, 24px)" }}>
          <p className="font-semibold leading-relaxed"
            style={{ color: "var(--text)", fontSize: "clamp(14px, 4vw, 17px)" }}>
            {currentQuestion?.question}
          </p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 gap-2 sm:gap-3">
          {currentQuestion?.options.map((option, i) => {
            const isSelected = selectedOption === option;
            const isCorrect = option === currentQuestion.answer;
            const showCorrect = answerState !== "idle" && isCorrect;
            const showWrong = answerState !== "idle" && isSelected && !isCorrect;

            let bg = "rgba(255,255,255,0.03)";
            let border = "1px solid var(--border)";
            let color = "var(--text)";
            let labelBg = "rgba(255,255,255,0.06)";

            if (showCorrect) { bg = "rgba(16,185,129,0.15)"; border = "1.5px solid #10B981"; labelBg = "#10B981"; }
            else if (showWrong) { bg = "rgba(239,68,68,0.12)"; border = "1.5px solid #EF4444"; color = "#FCA5A5"; labelBg = "#EF4444"; }
            else if (isSelected) { bg = "rgba(59,130,246,0.15)"; border = "1.5px solid var(--blue-light)"; labelBg = "var(--blue)"; }

            return (
              <button key={i} onClick={() => handleAnswer(option)}
                disabled={answerState !== "idle"}
                className="w-full text-left rounded-2xl flex items-center gap-3 transition-all"
                style={{
                  background: bg, border, padding: "clamp(10px, 3vw, 14px)",
                  cursor: answerState !== "idle" ? "default" : "pointer",
                  opacity: answerState !== "idle" && !isSelected && !isCorrect ? 0.35 : 1,
                }}>
                <span className="flex-shrink-0 flex items-center justify-center rounded-lg font-bold"
                  style={{ width: "32px", height: "32px", background: labelBg, color: showCorrect || showWrong ? "white" : color, fontSize: "13px" }}>
                  {optionLabels[i]}
                </span>
                <span style={{ color, fontSize: "clamp(12px, 3.5vw, 15px)", fontWeight: 500 }}>{option}</span>
                {showCorrect && <span className="ml-auto text-green-400">✓</span>}
                {showWrong && <span className="ml-auto text-red-400">✗</span>}
              </button>
            );
          })}
        </div>

        {/* Explication */}
        {showExplication && currentQuestion?.explication && (
          <div className="mt-3 px-4 py-3 rounded-xl animate-slide-down"
            style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.25)" }}>
            <p style={{ color: "var(--blue-light)", fontSize: "clamp(11px, 3vw, 13px)", fontWeight: 600 }}>
              💡 {currentQuestion.explication}
            </p>
          </div>
        )}

        <p className="text-center mt-4" style={{ color: "var(--muted)", fontSize: "12px" }}>
          {pseudo} • <span style={{ color: "var(--blue-light)" }}>{matiere?.name}</span>
        </p>
      </div>
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div style={{ fontSize: "36px" }}>⚡</div>
      </div>
    }>
      <QuizGame />
    </Suspense>
  );
}
