import { NextRequest, NextResponse } from "next/server"

const isSupabaseConfigured =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your_supabase_url_here"

export async function POST(req: NextRequest) {
  const { bookTitle, author, score, total } = await req.json()

  if (!bookTitle || !author || score == null || !total) {
    return NextResponse.json({ error: "필수 데이터가 누락되었습니다." }, { status: 400 })
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json({ session: null, skipped: true })
  }

  const { supabase } = await import("@/lib/supabase")
  const { data, error } = await supabase
    .from("quiz_sessions")
    .insert({ book_title: bookTitle, author, score, total })
    .select()
    .single()

  if (error) {
    console.error("Supabase insert error:", error)
    return NextResponse.json({ error: "저장 실패" }, { status: 500 })
  }

  return NextResponse.json({ session: data })
}

export async function GET() {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ sessions: [] })
  }

  const { supabase } = await import("@/lib/supabase")
  const { data, error } = await supabase
    .from("quiz_sessions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5)

  if (error) {
    return NextResponse.json({ error: "조회 실패" }, { status: 500 })
  }

  return NextResponse.json({ sessions: data })
}
