# Auth.js + Spring Boot JWT Authentication

This project implements authentication using **Auth.js (NextAuth.js v5)** on the frontend and **Spring Boot Security** with **JWT tokens** on the backend.

## Features

✅ JWT token-based authentication  
✅ Refresh token strategy for automatic token renewal  
✅ Credentials provider connecting to Spring Boot API  
✅ Protected routes and API calls  
✅ Session management with Auth.js  

## Project Structure

```
├── auth.ts                    # Auth.js configuration with JWT & refresh token logic
├── types/
│   └── next-auth.d.ts        # TypeScript type extensions for Auth.js
├── app/
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts  # Auth.js API route handler
│   ├── components/
│   │   └── AuthProvider.tsx  # Session provider wrapper
│   ├── login/
│   │   └── page.tsx          # Login page with credentials form
│   ├── dashboard/
│   │   └── page.tsx          # Protected page with API call example
│   ├── layout.tsx            # Root layout with AuthProvider
│   └── page.tsx              # Home page with auth status
```

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Auth.js Secret (generate with: openssl rand -base64 32)
AUTH_SECRET=your-secret-key-here

# Spring Boot API URL
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### 2. Spring Boot Backend Configuration

Your Spring Boot backend should provide these endpoints:

#### Login Endpoint
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}

Response:
{
  "id": "string",
  "username": "string",
  "email": "string",
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token",
  "expiresIn": 900  // seconds (e.g., 15 minutes)
}
```

#### Refresh Token Endpoint
```
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh-token"
}

Response:
{
  "accessToken": "new-jwt-token",
  "refreshToken": "new-refresh-token",  // optional
  "expiresIn": 900
}
```

#### Protected Endpoint Example
```
GET /api/protected/data
Authorization: Bearer {jwt-token}

Response: any JSON data
```

### 3. Update API URLs

Update the Spring Boot API URLs in:
- [auth.ts](auth.ts) - Lines 22 and 61 (login and refresh endpoints)
- [app/dashboard/page.tsx](app/dashboard/page.tsx) - Line 38 (protected endpoint)

### 4. Install Dependencies & Run

```bash
npm install
npm run dev
```

Navigate to `http://localhost:3000`

## How It Works

### Authentication Flow

1. **User Login**: User enters credentials on the login page
2. **Credentials Sent**: Auth.js sends credentials to Spring Boot `/login` endpoint
3. **Tokens Received**: Spring Boot returns `accessToken` and `refreshToken`
4. **Tokens Stored**: Auth.js stores tokens in the JWT session
5. **API Calls**: Frontend includes `Bearer {accessToken}` in API requests
6. **Auto Refresh**: When access token expires, Auth.js automatically calls `/refresh` endpoint

### Refresh Token Strategy

The refresh token logic in [auth.ts](auth.ts) handles:
- Storing access token expiry time
- Checking token validity before each session access
- Automatically refreshing expired tokens
- Handling refresh failures (redirects to login)

### Using the Session

**Server Components:**
```typescript
import { auth } from "@/auth"

export default async function ServerPage() {
  const session = await auth()
  const accessToken = session?.accessToken
}
```

**Client Components:**
```typescript
"use client"
import { useSession } from "next-auth/react"

export default function ClientPage() {
  const { data: session } = useSession()
  const accessToken = session?.accessToken
}
```

### Making Authenticated API Calls

```typescript
const response = await fetch("http://localhost:8080/api/protected/data", {
  headers: {
    Authorization: `Bearer ${session.accessToken}`,
    "Content-Type": "application/json",
  },
})
```

## Key Files Explained

### [auth.ts](auth.ts)
Core Auth.js configuration:
- **Credentials Provider**: Authenticates with Spring Boot
- **JWT Callback**: Manages access/refresh tokens
- **Session Callback**: Adds tokens to session object
- **refreshAccessToken()**: Auto-refreshes expired tokens

### [app/login/page.tsx](app/login/page.tsx)
Login form that:
- Collects username/password
- Calls `signIn()` from Auth.js
- Redirects to dashboard on success

### [app/dashboard/page.tsx](app/dashboard/page.tsx)
Protected page that:
- Requires authentication (redirects to login if not authenticated)
- Displays user info and JWT token
- Demonstrates authenticated API calls
- Handles token refresh errors

## Security Considerations

- ✅ Access tokens have short expiry (15 minutes recommended)
- ✅ Refresh tokens have longer expiry (7 days recommended)
- ✅ Tokens stored in secure HTTP-only cookies by Auth.js
- ✅ HTTPS required in production
- ✅ CORS properly configured in Spring Boot

## Spring Boot Security Example

```java
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        // Authenticate user
        // Generate JWT tokens
        return ResponseEntity.ok(AuthResponse.builder()
            .id(user.getId())
            .username(user.getUsername())
            .email(user.getEmail())
            .accessToken(jwtService.generateAccessToken(user))
            .refreshToken(jwtService.generateRefreshToken(user))
            .expiresIn(900) // 15 minutes
            .build());
    }
    
    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@RequestBody RefreshRequest request) {
        // Validate refresh token
        // Generate new access token
        return ResponseEntity.ok(AuthResponse.builder()
            .accessToken(newAccessToken)
            .refreshToken(newRefreshToken)
            .expiresIn(900)
            .build());
    }
}
```

## Troubleshooting

- **401 Unauthorized**: Check JWT token format and Spring Boot validation
- **Session not persisting**: Ensure `AUTH_SECRET` is set
- **Refresh fails**: Verify `/refresh` endpoint accepts correct payload
- **CORS errors**: Configure Spring Boot to allow your Next.js origin

## Next Steps

- Add user registration
- Implement role-based access control (RBAC)
- Add OAuth providers (Google, GitHub, etc.)
- Implement logout on all devices
- Add token revocation
