"use client"

import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { RotateCcw, BookOpen, Clock, Sparkles, ShoppingCart } from "lucide-react"
import { GlassEffect } from "@/components/ui/liquid-glass"
import type { QuizSession } from "@/lib/supabase"
import type { BookRecommendation } from "@/app/api/recommend-books/route"

interface QuizResultProps {
  score: number; total: number; bookTitle: string; author: string
  onRetry: () => void; onNewBook: () => void
}

export function QuizResult({ score, total, bookTitle, author, onRetry, onNewBook }: QuizResultProps) {
  const pct = Math.round((score / total) * 100)
  const [sessions, setSessions] = useState<QuizSession[]>([])
  const [recommendations, setRecommendations] = useState<BookRecommendation[]>([])
  const [loadingRecs, setLoadingRecs] = useState(true)

  const grade = pct === 100 ? "S" : pct >= 80 ? "A" : pct >= 60 ? "B" : pct >= 40 ? "C" : "D"
  const msg = pct === 100 ? "완벽해요! 이 책의 진정한 독자네요."
    : pct >= 80 ? "훌륭합니다! 책을 잘 이해하고 있어요."
    : pct >= 60 ? "좋아요! 조금 더 읽어보면 어떨까요?"
    : "다시 한번 읽어보는 건 어떨까요?"

  useEffect(() => {
    const fetchSessions = async () => {
      const res = await fetch("/api/save-result")
      if (res.ok) setSessions((await res.json()).sessions ?? [])
    }
    fetchSessions()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const fetchRecs = async () => {
      setLoadingRecs(true)
      try {
        const res = await fetch("/api/recommend-books", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookTitle, author }),
        })
        if (res.ok) setRecommendations((await res.json()).recommendations ?? [])
      } catch { /* 추천 실패 시 조용히 무시 */ }
      finally { setLoadingRecs(false) }
    }
    fetchRecs()
  }, [bookTitle, author])

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4">

      {/* Main card */}
      <GlassEffect className="rounded-3xl flex-col"
        style={{ background: "rgba(255,255,255,0.62)", boxShadow: "0 16px 56px rgba(0,0,0,0.15)" }}>
        <div className="p-8">

          {/* Score circle + Grade */}
          <div className="flex items-center justify-center gap-10 mb-7">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="6" />
                <motion.circle cx="50" cy="50" r="42" fill="none"
                  stroke="url(#scoreGrad)" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - pct / 100) }}
                  transition={{ duration: 1.4, ease: "easeOut", delay: 0.2 }} />
                <defs>
                  <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </svg>
              <motion.div className="text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                <div className="text-2xl font-semibold" style={{ color: "#0f172a" }}>
                  {score}<span className="text-sm font-normal" style={{ color: "#64748b" }}>/{total}</span>
                </div>
                <div className="text-[11px] font-medium" style={{ color: "#64748b" }}>{pct}%</div>
              </motion.div>
            </div>

            <div className="text-center">
              <motion.div initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
                className="text-7xl font-light text-transparent bg-clip-text"
                style={{ backgroundImage: "linear-gradient(135deg, #6366f1, #a855f7)" }}>
                {grade}
              </motion.div>
              <p className="text-[10px] uppercase tracking-widest mt-1 font-bold" style={{ color: "#64748b" }}>GRADE</p>
            </div>
          </div>

          {/* Book info */}
          <div className="text-center mb-2">
            <div className="flex items-center justify-center gap-2 mb-1">
              <BookOpen size={14} style={{ color: "#64748b", flexShrink: 0 }} />
              <span className="text-sm font-bold" style={{ color: "#1e293b" }}>{bookTitle} · {author}</span>
            </div>
            <p className="text-sm font-semibold" style={{ color: "#334155" }}>{msg}</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button onClick={onRetry}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-3.5 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "rgba(255,255,255,0.7)", boxShadow: "0 4px 14px rgba(0,0,0,0.1)", border: "1px solid rgba(255,255,255,0.8)" }}>
              <RotateCcw size={14} style={{ color: "#475569", flexShrink: 0 }} />
              <span className="text-sm font-semibold" style={{ color: "#334155" }}>다시 풀기</span>
            </button>
            <button onClick={onNewBook}
              className="flex-1 flex items-center justify-center rounded-2xl py-3.5 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "rgba(99,102,241,0.18)", boxShadow: "0 6px 20px rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.25)" }}>
              <span className="text-sm font-bold" style={{ color: "#4338ca" }}>새 책 선택</span>
            </button>
          </div>
        </div>
      </GlassEffect>

      {/* Book recommendations */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <GlassEffect className="rounded-3xl flex-col"
          style={{ background: "rgba(255,255,255,0.62)", boxShadow: "0 8px 32px rgba(0,0,0,0.1)" }}>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={14} style={{ color: "#6366f1", flexShrink: 0 }} />
              <span className="text-xs uppercase tracking-widest font-bold" style={{ color: "#334155" }}>이런 책은 어때요?</span>
            </div>

            {loadingRecs ? (
              <div className="space-y-4">
                {[0, 1, 2].map(i => (
                  <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-12 h-16 rounded-lg shrink-0" style={{ background: "rgba(0,0,0,0.08)" }} />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-3 rounded" style={{ background: "rgba(0,0,0,0.08)", width: "60%" }} />
                      <div className="h-2 rounded" style={{ background: "rgba(0,0,0,0.06)", width: "40%" }} />
                      <div className="h-2 rounded" style={{ background: "rgba(0,0,0,0.06)", width: "80%" }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {recommendations.map((rec, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="flex gap-3 items-start"
                    style={{ borderBottom: i < recommendations.length - 1 ? "1px solid rgba(0,0,0,0.07)" : "none", paddingBottom: i < recommendations.length - 1 ? "1rem" : 0 }}>
                    <div className="w-12 h-16 rounded-lg shrink-0 overflow-hidden"
                      style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.15))", boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
                      {rec.coverUrl ? (
                        <img src={rec.coverUrl} alt={rec.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen size={16} style={{ color: "#818cf8" }} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: "#1e293b" }}>{rec.title}</p>
                      <p className="text-xs mb-1" style={{ color: "#64748b" }}>{rec.author}</p>
                      <p className="text-xs leading-relaxed" style={{ color: "#475569" }}>{rec.reason}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </GlassEffect>
      </motion.div>

      {/* Session log */}
      {sessions.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <GlassEffect className="rounded-3xl flex-col"
            style={{ background: "rgba(255,255,255,0.62)", boxShadow: "0 8px 32px rgba(0,0,0,0.1)" }}>
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock size={14} style={{ color: "#94a3b8", flexShrink: 0 }} />
                <span className="text-xs uppercase tracking-widest font-bold" style={{ color: "#475569" }}>최근 기록</span>
              </div>
              <div className="space-y-3">
                {sessions.map((s, i) => (
                  <motion.div key={s.id ?? i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.06 }}
                    className="flex items-center justify-between py-2"
                    style={{ borderBottom: i < sessions.length - 1 ? "1px solid rgba(0,0,0,0.06)" : "none" }}>
                    <div>
                      <p className="text-sm font-bold" style={{ color: "#1e293b" }}>{s.book_title}</p>
                      <p className="text-xs" style={{ color: "#64748b" }}>{s.author}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold" style={{ color: "#1e293b" }}>{s.score}<span style={{ color: "#94a3b8" }}>/{s.total}</span></p>
                      <p className="text-xs" style={{ color: "#64748b" }}>{Math.round((s.score / s.total) * 100)}%</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </GlassEffect>
        </motion.div>
      )}
    </motion.div>
  )
}
