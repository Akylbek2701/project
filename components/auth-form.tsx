'use client'

import { useState } from 'react'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'

const inputClass =
  'w-full rounded-xl border border-[#e2ece7] bg-white px-4 py-3 text-[17px] text-[#0a0f0d] outline-none transition focus:border-[#138a68] focus:ring-2 focus:ring-[#138a68]/20'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isSignUp = mode === 'sign-up'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = isSignUp
      ? await authClient.signUp.email({ email, password, name })
      : await authClient.signIn.email({ email, password })

    if (error) {
      setLoading(false)
      setError(
        isSignUp
          ? 'Тіркелу мүмкін болмады. Email-ді тексеріп, қайта көріңіз.'
          : 'Email немесе құпиясөз қате.',
      )
      return
    }

    window.location.href = '/saulyq.html'
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-[#f4f8f6] px-4 py-10 text-[#0a0f0d]">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <div
            className="grid size-10 place-items-center rounded-[13px] bg-[#138a68] text-xl text-white"
            aria-hidden="true"
          >
            {'✚'}
          </div>
          <span className="text-3xl font-extrabold tracking-tight">Saulyq</span>
        </div>

        <div className="rounded-3xl border border-[#e2ece7] bg-white p-6 shadow-[0_12px_34px_#153d2b0d]">
          <h1 className="text-balance text-3xl font-bold tracking-tight">
            {isSignUp ? 'Тіркелу' : 'Қош келдіңіз'}
          </h1>
          <p className="mt-1.5 text-base leading-relaxed text-[#2f3c38]">
            {isSignUp
              ? 'Жеке аккаунт ашыңыз — қан қысымы тарихыңыз тек сізге көрінеді.'
              : 'Аккаунтыңызға кіріп, деректеріңізді көріңіз.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {isSignUp && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="name" className="text-base font-bold">
                  Аты-жөні
                </label>
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  className={inputClass}
                />
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-base font-bold">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-base font-bold">
                Құпиясөз
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                className={inputClass}
              />
              {isSignUp && <p className="text-sm text-[#2f3c38]">Кемінде 8 таңба</p>}
            </div>

            {error && (
              <p className="rounded-xl bg-[#fdecee] px-3 py-2 text-base text-[#b3313d]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#138a68] px-4 py-3 text-lg font-bold text-white transition hover:bg-[#0f7a5c] disabled:opacity-60"
            >
              {loading ? 'Күте тұрыңыз...' : isSignUp ? 'Тіркелу' : 'Кіру'}
            </button>
          </form>

          <p className="mt-6 text-center text-base text-[#2f3c38]">
            {isSignUp ? 'Аккаунтыңыз бар ма? ' : 'Аккаунтыңыз жоқ па? '}
            <Link
              href={isSignUp ? '/sign-in' : '/sign-up'}
              className="font-semibold text-[#138a68] underline-offset-4 hover:underline"
            >
              {isSignUp ? 'Кіру' : 'Тіркелу'}
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}
