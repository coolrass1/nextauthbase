"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [apiData, setApiData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Example function to call a protected Spring Boot endpoint
  const fetchProtectedData = async () => {
    if (!session?.accessToken) {
      setError("No access token available")
      return
    }

    setLoading(true)
    setError("")

    try {
      // TODO: Replace with your Spring Boot protected endpoint
      const response = await fetch("http://localhost:5000/api/cases", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch data")
      }

      const data = await response.json()
      setApiData(data)
    } catch (err: any) {
      setError(err.message || "Error fetching data")
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">Loading...</p>
      </div>
    )
  }

  if (!session) {
    return null
  }

  // Check if token refresh failed
  if (session.error === "RefreshAccessTokenError") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            Session Expired
          </h1>
          <p className="mb-4">Please sign in again.</p>
          <button
            onClick={() => router.push("/login")}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Dashboard
          </h1>
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                User Information
              </h2>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                <p className="text-sm">
                  <span className="font-medium">Name:</span> {session.user?.name || "N/A"}
                </p>
                <p className="text-sm mt-2">
                  <span className="font-medium">Email:</span> {session.user?.email || "N/A"}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Access Token (JWT)
              </h2>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                <p className="text-xs break-all font-mono text-gray-600 dark:text-gray-400">
                  {session.accessToken}
                </p>
              </div>
            </div>

            <div>
              <button
                onClick={fetchProtectedData}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? "Loading..." : "Fetch Protected Data"}
              </button>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-md">
                <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
              </div>
            )}

            {apiData && (
              <div>
                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  API Response
                </h2>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                  <pre className="text-xs overflow-auto">
                    {JSON.stringify(apiData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={() => router.push("/")}
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
