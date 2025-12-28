// Test script to simulate authentication with Spring Boot backend
// This demonstrates what Auth.js will send to your Spring Boot API

const testCredentials = {
  username: "rass@example.com",
  password: "password123"
}

async function testLogin() {
  console.log("Testing login with credentials:")
  console.log("Username:", testCredentials.username)
  console.log("Password:", testCredentials.password)
  console.log("\n--- Request to Spring Boot ---")
  
  // This simulates what Auth.js sends to your Spring Boot backend
  const loginRequest = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: testCredentials.username,
      password: testCredentials.password,
    }),
  }
  
  console.log("POST http://localhost:8080/api/auth/login")
  console.log("Headers:", loginRequest.headers)
  console.log("Body:", loginRequest.body)
  
  console.log("\n--- Expected Response from Spring Boot ---")
  console.log(`{
  "id": "user-id",
  "username": "${testCredentials.username}",
  "email": "${testCredentials.username}",
  "name": "User Name",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "refresh-token-here",
  "expiresIn": 900
}`)

  console.log("\n--- To test in browser ---")
  console.log("1. Open http://localhost:3000")
  console.log("2. Click 'Sign In'")
  console.log("3. Enter:")
  console.log("   Username:", testCredentials.username)
  console.log("   Password:", testCredentials.password)
  console.log("4. Click 'Sign in'")
  
  console.log("\n⚠️  NOTE: You need Spring Boot backend running on http://localhost:8080")
  console.log("   with /api/auth/login endpoint that accepts these credentials")
}

testLogin()
