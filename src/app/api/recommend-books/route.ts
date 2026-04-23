import { NextRequest, NextResponse } from "next/server"

export interface BookRecommendation {
  title: string
  author: string
  reason: string
  coverUrl: string | null
}

async function fetchCover(title: string, author: string): Promise<string | null> {
  try {
    const q = encodeURIComponent(`intitle:${title} inauthor:${author}`)
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=1`, { next: { revalidate: 86400 } })
    if (!res.ok) return null
    const data = await res.json()
    const thumbnail = data.items?.[0]?.volumeInfo?.imageLinks?.thumbnail ?? null
    return thumbnail ? thumbnail.replace("http://", "https://").replace("&zoom=1", "&zoom=2") : null
  } catch {
    return null
  }
}

function MOCK_RECOMMENDATIONS(title: string): BookRecommendation[] {
  return [
    { title: "82년생 김지영", author: "조남주", reason: `"${title}"처럼 개인과 사회의 갈등을 섬세하게 다룬 작품입니다.`, coverUrl: null },
    { title: "아몬드", author: "손원평", reason: "감정과 인간 본성에 대한 깊은 탐구가 담긴 소설입니다.", coverUrl: null },
    { title: "나는 나를 파괴할 권리가 있다", author: "김영하", reason: "인간 존재의 본질을 날카롭게 파고드는 작품입니다.", coverUrl: null },
  ]
}

export async function POST(req: NextRequest) {
  const { bookTitle, author } = await req.json()
  if (!bookTitle || !author) {
    return NextResponse.json({ error: "책 정보가 필요합니다." }, { status: 400 })
  }

  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey || apiKey === "your_openrouter_api_key_here") {
    await new Promise((r) => setTimeout(r, 800))
    const recs = MOCK_RECOMMENDATIONS(bookTitle)
    const withCovers = await Promise.all(
      recs.map(async (r) => ({ ...r, coverUrl: await fetchCover(r.title, r.author) }))
    )
    return NextResponse.json({ recommendations: withCovers })
  }

  const prompt = `"${bookTitle}"(${author})과 비슷한 책 3권을 JSON으로만 반환하세요.
형식: {"recommendations":[{"title":"책제목","author":"저자","reason":"추천이유 1문장"}]}
JSON만 반환, 설명 없이`

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Book Quiz Generator",
    },
    body: JSON.stringify({
      model: "anthropic/claude-haiku-4-5",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 600,
    }),
  })

  if (!response.ok) {
    const recs = MOCK_RECOMMENDATIONS(bookTitle)
    const withCovers = await Promise.all(
      recs.map(async (r) => ({ ...r, coverUrl: await fetchCover(r.title, r.author) }))
    )
    return NextResponse.json({ recommendations: withCovers })
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content ?? ""

  try {
    const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
    const parsed: { recommendations: Omit<BookRecommendation, "coverUrl">[] } = JSON.parse(cleaned)
    const withCovers = await Promise.all(
      parsed.recommendations.map(async (r) => ({ ...r, coverUrl: await fetchCover(r.title, r.author) }))
    )
    return NextResponse.json({ recommendations: withCovers })
  } catch {
    const recs = MOCK_RECOMMENDATIONS(bookTitle)
    const withCovers = await Promise.all(
      recs.map(async (r) => ({ ...r, coverUrl: await fetchCover(r.title, r.author) }))
    )
    return NextResponse.json({ recommendations: withCovers })
  }
}
