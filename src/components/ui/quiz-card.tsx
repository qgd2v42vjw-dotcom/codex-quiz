"use client"

import { motion, AnimatePresence } from "motion/react"
import { CheckCircle, XCircle, ChevronRight, ArrowRight } from "lucide-react"
import { GlassEffect } from "@/components/ui/liquid-glass"
import type { Question } from "@/app/api/generate-quiz/route"

interface QuizCardProps {
  question: Question
  index: number
  total: number
  onAnswer: (isCorrect: boolean, selectedIndex: number) => void
  isAnswered: boolean
  selectedIndex: number | null
  bookTitle: string
  author: string
  onNext: () => void
  isLast: boolean
}

export function QuizCard({ question, index, total, onAnswer, isAnswered, selectedIndex, bookTitle, author, onNext, isLast }: QuizCardProps) {
  const handleSelect = (i: number) => {
    if (isAnswered) return
    onAnswer(i === question.correctIndex, i)
  }

  const getOptionClass = (i: number) => {
    if (!isAnswered) return "hover:scale-[1.01] hover:shadow-lg cursor-pointer"
    if (i === question.correctIndex) return "cursor-default"
    if (i === selectedIndex) return "cursor-default opacity-70"
    return "cursor-default opacity-40"
  }

  const getOptionStyle = (i: number): React.CSSProperties => {
    if (!isAnswered) return {}
    if (i === question.correctIndex) return {
      boxShadow: "0 6px 20px rgba(34,197,94,0.25), 0 0 0 1.5px rgba(34,197,94,0.4), inset 2px 2px 1px rgba(255,255,255,0.6)",
      background: "rgba(220,252,231,0.5)",
    }
    if (i === selectedIndex) return {
      boxShadow: "0 4px 14px rgba(239,68,68,0.2), 0 0 0 1.5px rgba(239,68,68,0.3)",
      background: "rgba(254,226,226,0.4)",
    }
    return {}
  }

  return (
    <GlassEffect className="rounded-3xl flex-col p-0 overflow-hidden" style={{ boxShadow: "0 12px 48px rgba(0,0,0,0.15)" }}>
      <div className="p-7">
        {/* Book + progress */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs text-slate-700 font-semibold">{bookTitle} · {author}</span>
          <span className="text-xs text-slate-600 font-bold">{index + 1} / {total}</span>
        </div>

        {/* Progress bar */}
        <div className="h-1 rounded-full mb-7 overflow-hidden" style={{ background: "rgba(0,0,0,0.08)" }}>
          <motion.div className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, rgba(99,102,241,0.7), rgba(168,85,247,0.6))" }}
            initial={{ width: 0 }}
            animate={{ width: `${((index + 1) / total) * 100}%` }}
            transition={{ duration: 0.5 }} />
        </div>

        {/* Question */}
        <p className="text-lg font-medium text-slate-800 leading-relaxed mb-7">{question.question}</p>

        {/* Options */}
        <div className="space-y-3">
          {question.options.map((option, i) => (
            <motion.div key={i}
              whileTap={!isAnswered ? { scale: 0.98 } : {}}
              className={`transition-all duration-300 ${getOptionClass(i)}`}
              style={getOptionStyle(i)}
              onClick={() => handleSelect(i)}>
              <GlassEffect className="rounded-2xl px-4 py-3.5 flex-row items-center justify-between gap-3"
                style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                <span className="text-sm text-slate-900 font-medium flex-1">{option}</span>
                <AnimatePresence>
                  {isAnswered && i === question.correctIndex && (
                    <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      <CheckCircle size={17} className="text-green-500 shrink-0" />
                    </motion.span>
                  )}
                  {isAnswered && i === selectedIndex && i !== question.correctIndex && (
                    <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      <XCircle size={17} className="text-red-400 shrink-0" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </GlassEffect>
            </motion.div>
          ))}
        </div>

        {/* Explanation */}
        <AnimatePresence>
          {isAnswered && selectedIndex !== null && selectedIndex !== question.correctIndex && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 20 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden">
              <GlassEffect className="rounded-2xl flex-col p-4"
                style={{ background: "rgba(255,255,255,0.35)", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}>
                <div className="flex items-start gap-2">
                  <ChevronRight size={14} className="text-slate-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1.5">정답 해설</p>
                    <p className="text-sm text-slate-800 leading-relaxed font-medium">{question.explanation}</p>
                  </div>
                </div>
              </GlassEffect>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Next button */}
      <AnimatePresence>
        {isAnswered && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="px-7 pb-7">
            <GlassEffect
              className="rounded-2xl py-3.5 justify-center items-center hover:scale-[1.02] cursor-pointer"
              style={{ background: "rgba(99,102,241,0.15)", boxShadow: "0 6px 20px rgba(99,102,241,0.2)" }}
              onClick={onNext}>
              <span className="flex items-center gap-2 text-indigo-700 font-medium text-sm">
                {isLast ? "결과 보기" : "다음 문제"} <ArrowRight size={15} />
              </span>
            </GlassEffect>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassEffect>
  )
}
