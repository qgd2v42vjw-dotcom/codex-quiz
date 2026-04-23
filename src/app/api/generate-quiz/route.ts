import { NextRequest, NextResponse } from "next/server"

export interface Question {
  id: number
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface GenerateQuizResponse {
  questions: Question[]
  bookTitle: string
  author: string
}

function MOCK_QUESTIONS(title: string, author: string): Question[] {
  return [
    {
      id: 1,
      question: `"${title}"에서 주인공이 처음으로 맞닥뜨리는 핵심 갈등은 무엇인가요?`,
      options: ["①사회적 편견과의 충돌", "②가족과의 불화", "③내면의 정체성 혼란", "④경제적 어려움"],
      correctIndex: 2,
      explanation: `${author}의 작품은 인물의 내면 심리를 섬세하게 묘사하는 것으로 유명합니다. 주인공의 정체성 혼란은 작품 전반에 걸쳐 핵심 주제로 다루어집니다.`,
    },
    {
      id: 2,
      question: `"${title}"의 서술 방식으로 가장 적절한 것은?`,
      options: ["①전지적 작가 시점", "②1인칭 주인공 시점", "③3인칭 관찰자 시점", "④복수 시점 교차"],
      correctIndex: 0,
      explanation: "전지적 작가 시점을 통해 독자는 인물의 내면 심리를 깊이 있게 들여다볼 수 있습니다. 이 방식은 작품의 주제 의식을 효과적으로 전달합니다.",
    },
    {
      id: 3,
      question: `${author} 작가의 문학적 특징과 가장 거리가 먼 것은?`,
      options: ["①섬세한 심리 묘사", "②사회 비판적 시각", "③유머와 풍자 중심", "④인간 존재에 대한 탐구"],
      correctIndex: 2,
      explanation: "이 작가는 인물의 심리와 사회적 맥락을 진지하게 탐구하는 것이 특징입니다. 가벼운 유머나 풍자보다는 묵직한 주제 의식을 가진 작품을 주로 씁니다.",
    },
    {
      id: 4,
      question: `"${title}"에서 반복적으로 등장하는 상징적 소재는 무엇인가요?`,
      options: ["①물과 강", "②음식과 식사", "③거울과 창문", "④책과 글쓰기"],
      correctIndex: 1,
      explanation: "음식과 식사는 인물 간의 관계, 권력 구조, 일상의 균열을 상징적으로 보여주는 소재로 기능합니다. 이를 통해 작가는 표면 아래 숨겨진 긴장을 표현합니다.",
    },
    {
      id: 5,
      question: `"${title}"이 독자에게 궁극적으로 던지는 질문은 무엇인가요?`,
      options: [
        "①성공이란 무엇인가",
        "②인간다움이란 무엇인가",
        "③행복은 어디서 오는가",
        "④사랑은 가능한가",
      ],
      correctIndex: 1,
      explanation: "작품은 극단적 상황 속 인물을 통해 '인간다움'의 본질을 묻습니다. 사회가 규정하는 정상성과 개인의 존재 방식 사이의 긴장이 작품의 핵심 질문입니다.",
    },
  ]
}

const DIFFICULTY_GUIDE: Record<string, string> = {
  "하": "책의 줄거리, 주인공 이름, 배경 등 기본적인 내용 위주로 쉽게 출제하세요.",
  "중": "책의 주제, 인물 관계, 중요 사건 등 일반적인 독해 수준으로 출제하세요.",
  "상": "작가의 의도, 상징과 은유, 문학적 기법, 작품 간 비교 등 심층적으로 출제하세요.",
}

export async function POST(req: NextRequest) {
  const { title, author, difficulty = "중" } = await req.json()

  if (!title || !author) {
    return NextResponse.json({ error: "책 제목과 저자를 입력해주세요." }, { status: 400 })
  }

  const apiKey = process.env.OPENROUTER_API_KEY

  // API 키 없으면 목업 데이터로 UI 테스트
  if (!apiKey || apiKey === "your_openrouter_api_key_here") {
    await new Promise((r) => setTimeout(r, 1500)) // 로딩 애니메이션 확인용
    return NextResponse.json({
      questions: MOCK_QUESTIONS(title, author),
      bookTitle: title,
      author,
    } satisfies GenerateQuizResponse)
  }

  const diffGuide = DIFFICULTY_GUIDE[difficulty] ?? DIFFICULTY_GUIDE["중"]
  const prompt = `"${title}"(${author}) 책의 객관식 문제 5개를 JSON으로만 반환하세요.
난이도: ${difficulty} — ${diffGuide}
형식: {"questions":[{"id":1,"question":"질문","options":["①A","②B","③C","④D"],"correctIndex":0,"explanation":"해설"}]}
규칙: correctIndex는 0-3, 해설은 1문장, JSON만 반환`

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3001",
      "X-Title": "Book Quiz Generator",
    },
    body: JSON.stringify({
      model: "anthropic/claude-haiku-4-5",
      messages: [
        { role: "user", content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 1500,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    console.error("OpenRouter error:", err)
    return NextResponse.json({ error: "AI 문제 생성 중 오류가 발생했습니다." }, { status: 502 })
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content ?? ""

  let parsed: { questions: Question[] }
  try {
    const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
    parsed = JSON.parse(cleaned)
  } catch {
    console.error("JSON parse error:", content)
    return NextResponse.json({ error: "응답 파싱 중 오류가 발생했습니다." }, { status: 500 })
  }

  return NextResponse.json({
    questions: parsed.questions,
    bookTitle: title,
    author,
  } satisfies GenerateQuizResponse)
}
