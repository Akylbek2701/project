import { NextResponse } from "next/server"
import { createHash, createHmac, timingSafeEqual } from "crypto"

export async function POST(req: Request) {
  try {
    const { token } = await req.json()
    const secret = process.env.ALTCHA_SECRET ?? ""
    if (!token || !secret) {
      return NextResponse.json({ success: false }, { status: 400 })
    }

    const p = JSON.parse(Buffer.from(token, "base64").toString("utf8"))
    if (p.algorithm !== "SHA-256") {
      return NextResponse.json({ success: false })
    }

    // мерзімі өтпегенін тексеру
    const match = /expires=(\d+)/.exec(p.salt ?? "")
    if (!match || Date.now() > Number(match[1])) {
      return NextResponse.json({ success: false })
    }

    // шешім дұрыс па
    const check = createHash("sha256").update(p.salt + p.number).digest("hex")
    if (check !== p.challenge) {
      return NextResponse.json({ success: false })
    }

    // challenge-ді біз бердік пе (қолтаңба)
    const expected = createHmac("sha256", secret).update(p.challenge).digest("hex")
    const a = Buffer.from(expected)
    const b = Buffer.from(String(p.signature))
    const ok = a.length === b.length && timingSafeEqual(a, b)

    return NextResponse.json({ success: ok })
  } catch {
    return NextResponse.json({ success: false }, { status: 400 })
  }
}
