"use client"

import { useRef, useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { BookInput, type Difficulty } from "@/components/ui/book-input"
import { QuizCard } from "@/components/ui/quiz-card"
import { QuizResult } from "@/components/ui/quiz-result"
import { GlassFilter } from "@/components/ui/liquid-glass"
import type { Question, GenerateQuizResponse } from "@/app/api/generate-quiz/route"

type Stage = "input" | "quiz" | "result"
interface AnswerState { selectedIndex: number; isCorrect: boolean }

export default function Home() {
  const [stage, setStage] = useState<Stage>("input")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [bookTitle, setBookTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Map<number, AnswerState>>(new Map())
  const savingRef = useRef(false)

  const handleSubmit = async (title: string, auth: string, difficulty: Difficulty) => {
    setIsLoading(true); setError(null)
    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, author: auth, difficulty }),
      })
      const data: GenerateQuizResponse & { error?: string } = await res.json()
      if (!res.ok || data.error) { setError(data.error ?? "오류가 발생했습니다."); return }
      setQuestions(data.questions); setBookTitle(title); setAuthor(auth)
      setCurrentIndex(0); setAnswers(new Map()); savingRef.current = false; setStage("quiz")
    } catch { setError("네트워크 오류가 발생했습니다.") }
    finally { setIsLoading(false) }
  }

  const handleAnswer = (isCorrect: boolean, idx: number) =>
    setAnswers(prev => new Map(prev).set(currentIndex, { selectedIndex: idx, isCorrect }))

  const score = [...answers.values()].filter(a => a.isCorrect).length
  const currentAnswer = answers.get(currentIndex) ?? null

  const goToResult = async (finalAnswers: Map<number, AnswerState>) => {
    if (savingRef.current) return
    savingRef.current = true
    const finalScore = [...finalAnswers.values()].filter(a => a.isCorrect).length
    await fetch("/api/save-result", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookTitle, author, score: finalScore, total: questions.length }),
    }).catch(() => {})
    setStage("result")
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden"
      style={{
        background: `url("https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1470&auto=format&fit=crop") center center / cover no-repeat fixed`,
      }}>

      <GlassFilter />

      {/* Overlay — 어둡게 눌러서 텍스트 가독성 확보 */}
      <div className="fixed inset-0 pointer-events-none"
        style={{ background: "rgba(10,15,30,0.55)" }} />

      {/* Floating blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute top-[-10%] left-[-5%] w-96 h-96 rounded-full opacity-40"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,0.6), rgba(200,220,255,0.3))", animation: "float 9s ease-in-out infinite", filter: "blur(40px)" }} />
        <div className="absolute bottom-[-5%] right-[-5%] w-80 h-80 rounded-full opacity-35"
          style={{ background: "radial-gradient(circle, rgba(255,220,180,0.5), rgba(255,180,100,0.2))", animation: "float2 11s ease-in-out infinite", filter: "blur(50px)" }} />
        <div className="absolute top-1/3 right-[-8%] w-64 h-64 rounded-full opacity-30"
          style={{ background: "radial-gradient(circle, rgba(180,220,255,0.6), rgba(120,180,255,0.2))", animation: "float 7s ease-in-out infinite 2s", filter: "blur(45px)" }} />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-lg mx-auto py-10">
        <AnimatePresence mode="wait">

          {stage === "input" && (
            <motion.div key="input" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <BookInput onSubmit={handleSubmit} isLoading={isLoading} />
              {error && (
                <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="text-center text-sm mt-4 text-red-500/80">
                  {error}
                </motion.p>
              )}
            </motion.div>
          )}

          {stage === "quiz" && questions.length > 0 && (
            <motion.div key={`quiz-${currentIndex}`}
              initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35 }}>
              <QuizCard
                question={questions[currentIndex]} index={currentIndex} total={questions.length}
                onAnswer={handleAnswer} isAnswered={currentAnswer !== null}
                selectedIndex={currentAnswer?.selectedIndex ?? null}
                bookTitle={bookTitle} author={author}
                onNext={() => {
                  if (currentIndex < questions.length - 1) {
                    setCurrentIndex(i => i + 1)
                  } else {
                    goToResult(answers)
                  }
                }}
                isLast={currentIndex === questions.length - 1}
              />
            </motion.div>
          )}

          {stage === "result" && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <QuizResult score={score} total={questions.length} bookTitle={bookTitle} author={author}
                onRetry={() => { setCurrentIndex(0); setAnswers(new Map()); savingRef.current = false; setStage("quiz") }}
                onNewBook={() => { setStage("input"); setQuestions([]) }} />
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  )
}
