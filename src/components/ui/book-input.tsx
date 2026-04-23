"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { BookOpen, User, Sparkles, Loader2 } from "lucide-react"
import { GlassEffect } from "@/components/ui/liquid-glass"

export type Difficulty = "하" | "중" | "상"

interface BookInputProps {
  onSubmit: (title: string, author: string, difficulty: Difficulty) => void
  isLoading: boolean
}

const DIFFICULTIES: { value: Difficulty; label: string; desc: string }[] = [
  { value: "하", label: "하", desc: "쉬움" },
  { value: "중", label: "중", desc: "보통" },
  { value: "상", label: "상", desc: "어려움" },
]

export function BookInput({ onSubmit, isLoading }: BookInputProps) {
  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [difficulty, setDifficulty] = useState<Difficulty>("중")
  const [focused, setFocused] = useState<"title" | "author" | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim() && author.trim() && !isLoading) onSubmit(title.trim(), author.trim(), difficulty)
  }

  const isReady = title.trim().length > 0 && author.trim().length > 0

  return (
    <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>

      {/* Header */}
      <div className="text-center mb-10">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block mb-5">
          <GlassEffect className="rounded-2xl p-5 hover:scale-105"
            style={{ background: "rgba(255,255,255,0.55)", boxShadow: "0 8px 32px rgba(0,0,0,0.18)" }}>
            <BookOpen size={34} className="text-slate-900" strokeWidth={1.8} />
          </GlassEffect>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="text-4xl font-semibold text-white mb-2"
          style={{ textShadow: "0 2px 12px rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.3)" }}>
          CODEX
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="text-sm text-white/90 font-medium"
          style={{ textShadow: "0 1px 8px rgba(0,0,0,0.5)" }}>
          책 정보를 입력하면 AI가 문제를 만들어드립니다
        </motion.p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3">

        {/* Title */}
        <motion.div animate={{ scale: focused === "title" ? 1.02 : 1 }} transition={{ duration: 0.2 }}>
          <GlassEffect className="rounded-2xl" style={{
            background: "rgba(255,255,255,0.65)",
            boxShadow: focused === "title"
              ? "0 8px 32px rgba(0,0,0,0.15), 0 0 0 1.5px rgba(255,255,255,0.8)"
              : "0 4px 16px rgba(0,0,0,0.12)"
          }}>
            <div className="flex items-center gap-3 px-5 py-4">
              <BookOpen size={20} className="shrink-0 transition-colors" style={{ color: focused === "title" ? "#0f172a" : "#334155" }} strokeWidth={1.8} />
              <div className="flex-1">
                <p className="text-[11px] uppercase tracking-widest font-bold mb-1" style={{ color: "#1e293b" }}>책 제목</p>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                  onFocus={() => setFocused("title")} onBlur={() => setFocused(null)}
                  placeholder="예: 어린 왕자" disabled={isLoading}
                  className="w-full bg-transparent outline-none text-base font-medium placeholder:text-slate-500"
                  style={{ color: "#0f172a" }} />
              </div>
            </div>
          </GlassEffect>
        </motion.div>

        {/* Author */}
        <motion.div animate={{ scale: focused === "author" ? 1.02 : 1 }} transition={{ duration: 0.2 }}>
          <GlassEffect className="rounded-2xl" style={{
            background: "rgba(255,255,255,0.65)",
            boxShadow: focused === "author"
              ? "0 8px 32px rgba(0,0,0,0.15), 0 0 0 1.5px rgba(255,255,255,0.8)"
              : "0 4px 16px rgba(0,0,0,0.12)"
          }}>
            <div className="flex items-center gap-3 px-5 py-4">
              <User size={20} className="shrink-0 transition-colors" style={{ color: focused === "author" ? "#0f172a" : "#334155" }} strokeWidth={1.8} />
              <div className="flex-1">
                <p className="text-[11px] uppercase tracking-widest font-bold mb-1" style={{ color: "#1e293b" }}>저자</p>
                <input type="text" value={author} onChange={e => setAuthor(e.target.value)}
                  onFocus={() => setFocused("author")} onBlur={() => setFocused(null)}
                  placeholder="예: 생텍쥐페리" disabled={isLoading}
                  className="w-full bg-transparent outline-none text-base font-medium placeholder:text-slate-500"
                  style={{ color: "#0f172a" }} />
              </div>
            </div>
          </GlassEffect>
        </motion.div>

        {/* Difficulty */}
        <GlassEffect className="rounded-2xl" style={{ background: "rgba(255,255,255,0.65)", boxShadow: "0 4px 16px rgba(0,0,0,0.12)" }}>
          <div className="px-5 py-4">
            <p className="text-[11px] uppercase tracking-widest font-bold mb-3" style={{ color: "#1e293b" }}>난이도</p>
            <div className="flex gap-2">
              {DIFFICULTIES.map(({ value, label, desc }) => {
                const selected = difficulty === value
                return (
                  <button key={value} type="button" onClick={() => setDifficulty(value)} disabled={isLoading}
                    className="flex-1 py-2.5 rounded-xl transition-all duration-200 flex flex-col items-center gap-0.5"
                    style={{
                      background: selected ? "rgba(99,102,241,0.18)" : "rgba(255,255,255,0.4)",
                      border: selected ? "1.5px solid rgba(99,102,241,0.4)" : "1.5px solid rgba(0,0,0,0.06)",
                      boxShadow: selected ? "0 4px 12px rgba(99,102,241,0.15)" : "none",
                    }}>
                    <span className="text-sm font-bold" style={{ color: selected ? "#4338ca" : "#475569" }}>{label}</span>
                    <span className="text-[10px] font-medium" style={{ color: selected ? "#6366f1" : "#94a3b8" }}>{desc}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </GlassEffect>

        {/* Submit */}
        <motion.div whileTap={isReady && !isLoading ? { scale: 0.97 } : {}} className="mt-2">
          <button type="submit" disabled={!isReady || isLoading} className="w-full text-left">
          <GlassEffect
            className={`rounded-2xl transition-all duration-300 ${!isReady || isLoading ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.02]"}`}
            style={{
              background: "rgba(255,255,255,0.65)",
              boxShadow: isReady ? "0 8px 24px rgba(0,0,0,0.18)" : "none"
            }}>
            <div className="flex items-center gap-3 px-5 py-4">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-3 font-semibold text-sm" style={{ color: "#1e293b" }}>
                    <Loader2 size={20} className="animate-spin shrink-0" />
                    <span>문제 생성 중...</span>
                  </motion.span>
                ) : (
                  <motion.span key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-3 font-semibold text-sm" style={{ color: "#1e293b" }}>
                    <Sparkles size={20} className="shrink-0" />
                    <span>문제 만들기</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </GlassEffect>
          </button>
        </motion.div>
      </form>

    </motion.div>
  )
}
