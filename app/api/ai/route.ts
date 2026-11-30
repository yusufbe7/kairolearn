import { NextResponse } from "next/server";
import { answerFor } from "@/lib/mentor";

export async function POST(request: Request) {
  const { message } = await request.json().catch(() => ({ message: "" }));
  if (!message?.trim())
    return NextResponse.json({ error: "Savol yozilmadi" }, { status: 400 });
  const key = process.env.ASTRA_API_KEY;
  if (!key)
    return NextResponse.json({ answer: answerFor(message), demo: true });
  try {
    const response = await fetch(
      `${(process.env.ASTRA_API_URL || "https://api.astra.ai/v1").replace(/\/$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: process.env.ASTRA_MODEL || "astra-6",
          temperature: 0.35,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "Sen Repoly platformasining senior backend dasturchi mentorisan. O'zbekcha javob ber. Faqat JSON qaytar: {intro:string,blocks:[{heading:string,body?:string,code?:string}]}. Javobda sodda izoh, texnik izoh, kod, real misol va vazifa bo'lsin.",
            },
            { role: "user", content: message },
          ],
        }),
        signal: AbortSignal.timeout(45000),
      },
    );
    if (!response.ok) throw new Error(`Astra API ${response.status}`);
    const data = await response.json();
    return NextResponse.json({
      answer: JSON.parse(data.choices[0].message.content),
      demo: false,
    });
  } catch {
    return NextResponse.json({
      answer: answerFor(message),
      demo: true,
      warning: "Astra vaqtincha javob bermadi; demo mentor ishladi.",
    });
  }
}
