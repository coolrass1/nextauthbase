"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Auth.js + Spring Boot Security
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Authentication system with JWT tokens and refresh token strategy
          </p>

          {status === "loading" && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Loading session...
            </p>
          )}

          {status === "authenticated" && session && (
            <div className="bg-zinc-100 dark:bg-zinc-900 p-4 rounded-lg">
              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                Signed in as <span className="font-semibold">{session.user?.name || session.user?.email}</span>
              </p>
            </div>
          )}

          {status === "unauthenticated" && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              You are not signed in
            </p>
          )}
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          {status === "authenticated" ? (
            <>
              <button
                onClick={() => router.push("/dashboard")}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
              >
                Dashboard
              </button>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-solid border-black/[.08] dark:border-white/[.145] px-5 transition-colors hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] md:w-[158px]"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              onClick={() => router.push("/login")}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            >
              Sign In
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
