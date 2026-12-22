import { NextResponse } from "next/server"
import { createHash, createHmac, randomBytes, randomInt } from "crypto"

export const dynamic = "force-dynamic"

export async function GET() {
  const secret = process.env.ALTCHA_SECRET ?? ""
  const maxnumber = 50000
  const expires = Date.now() + 5 * 60 * 1000 // 5 минут
  const salt = `${randomBytes(12).toString("hex")}?expires=${expires}`
  const number = randomInt(0, maxnumber + 1)

  const challenge = createHash("sha256").update(salt + number).digest("hex")
  const signature = createHmac("sha256", secret).update(challenge).digest("hex")

  return NextResponse.json({
    algorithm: "SHA-256",
    challenge,
    salt,
    signature,
    maxnumber,
  })
}
