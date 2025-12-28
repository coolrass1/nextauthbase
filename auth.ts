import NextAuth, { User } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import type { JWT } from "next-auth/jwt"

// Define the shape of the JWT token
interface ExtendedToken extends JWT {
  accessToken?: string
  refreshToken?: string
  accessTokenExpires?: number
  user?: {
    id: string
    name?: string | null
    email?: string | null
  }
  error?: string
}

// Define the shape of the user returned from Spring Boot
interface SpringBootUser extends User {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

// Function to refresh the access token
async function refreshAccessToken(token: ExtendedToken): Promise<ExtendedToken> {
  try {
    // TODO: Replace with your Spring Boot API URL
    const response = await fetch("http://localhost:5000/api/auth/refresh", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refreshToken: token.refreshToken,
      }),
    })

    const refreshedTokens = await response.json()

    if (!response.ok) {
      throw refreshedTokens
    }

    return {
      ...token,
      accessToken: refreshedTokens.accessToken,
      accessTokenExpires: Date.now() + refreshedTokens.expiresIn * 1000,
      refreshToken: refreshedTokens.refreshToken ?? token.refreshToken, // Fall back to old refresh token
    }
  } catch (error) {
    console.error("Error refreshing access token:", error)
    return {
      ...token,
      error: "RefreshAccessTokenError",
    }
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          // TODO: Replace with your Spring Boot API URL
          const response = await fetch("http://localhost:5000/api/auth/signin", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              username: credentials?.username,
              password: credentials?.password,
            }),
          })

          if (!response.ok) {
            return null
          }

          const data = await response.json()

          // Return user object with tokens
          // Adjust this based on your Spring Boot API response
          return {
            id: data.id?.toString() || data.userId?.toString(),
            name: data.name || data.username || data.email,
            email: data.email,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            expiresIn: data.expiresIn || 86400, // Default to 24 hours if not provided
          } as SpringBootUser
        } catch (error) {
          console.error("Authentication error:", error)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Initial sign in
      if (user) {
        const springBootUser = user as SpringBootUser
        // Decode the JWT to get the actual expiration time
        let tokenExpires = Date.now() + springBootUser.expiresIn * 1000
        
        try {
          // Try to extract exp from JWT payload
          const payload = JSON.parse(
            Buffer.from(springBootUser.accessToken.split('.')[1], 'base64').toString()
          )
          if (payload.exp) {
            // JWT exp is in seconds, convert to milliseconds
            tokenExpires = payload.exp * 1000
          }
        } catch (e) {
          // If decoding fails, use the default expiresIn
          console.log('Could not decode JWT, using default expiry')
        }
        
        return {
          ...token,
          accessToken: springBootUser.accessToken,
          refreshToken: springBootUser.refreshToken,
          accessTokenExpires: tokenExpires,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        } as ExtendedToken
      }

      // Return previous token if the access token has not expired yet
      // Add 60 second buffer to prevent edge cases
      if (Date.now() < (token.accessTokenExpires as number) - 60000) {
        return token
      }

      // Access token has expired, require re-login
      // If you have a working refresh endpoint, uncomment the line below
      // return await refreshAccessToken(token as ExtendedToken)
      
      return {
        ...token,
        error: "RefreshAccessTokenError",
      } as ExtendedToken
    },
    async session({ session, token }) {
      // Add custom properties to the session
      if (token.user) {
        session.user = {
          ...session.user,
          ...token.user,
        }
      }
      session.accessToken = token.accessToken as string
      session.error = token.error as string | undefined

      return session
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
})
