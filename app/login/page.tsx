import { signIn } from "@/auth"
import { redirect } from "next/navigation"
import LoginForm from "./LoginForm"

export default function LoginPage() {
  async function handleLogin(formData: FormData) {
    "use server"
    
    const username = formData.get("username") as string
    const password = formData.get("password") as string

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    })

    if (result?.error) {
      throw new Error("Invalid credentials")
    }

    return { success: true }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <LoginForm handleLogin={handleLogin} />
    </div>
  )
}
