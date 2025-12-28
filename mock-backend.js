const http = require('http');

const PORT = 8080;

// Mock user database
const validCredentials = {
  username: 'rass@example.com',
  password: 'password123'
};

const mockUser = {
  id: 'user-123',
  username: 'rass@example.com',
  email: 'rass@example.com',
  name: 'Rass User'
};

// Generate mock JWT tokens
function generateMockToken(type = 'access') {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
  const payload = Buffer.from(JSON.stringify({
    sub: mockUser.id,
    email: mockUser.email,
    type: type,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (type === 'access' ? 900 : 604800)
  })).toString('base64');
  const signature = 'mock-signature';
  return `${header}.${payload}.${signature}`;
}

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Parse request body
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    console.log(`${req.method} ${req.url}`);
    
    // Login endpoint
    if (req.url === '/api/auth/login' && req.method === 'POST') {
      try {
        const credentials = JSON.parse(body);
        console.log('Login attempt:', credentials.username);
        
        if (credentials.username === validCredentials.username && 
            credentials.password === validCredentials.password) {
          
          const response = {
            ...mockUser,
            accessToken: generateMockToken('access'),
            refreshToken: generateMockToken('refresh'),
            expiresIn: 900 // 15 minutes
          };
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(response));
          console.log('✓ Login successful');
        } else {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid credentials' }));
          console.log('✗ Login failed: Invalid credentials');
        }
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Bad request' }));
      }
    }
    // Refresh token endpoint
    else if (req.url === '/api/auth/refresh' && req.method === 'POST') {
      try {
        const data = JSON.parse(body);
        console.log('Token refresh attempt');
        
        if (data.refreshToken) {
          const response = {
            accessToken: generateMockToken('access'),
            refreshToken: generateMockToken('refresh'),
            expiresIn: 900
          };
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(response));
          console.log('✓ Token refreshed successfully');
        } else {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid refresh token' }));
        }
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Bad request' }));
      }
    }
    // Protected endpoint example
    else if (req.url === '/api/protected/data' && req.method === 'GET') {
      const authHeader = req.headers['authorization'];
      
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const response = {
          message: 'This is protected data',
          timestamp: new Date().toISOString(),
          user: mockUser
        };
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(response));
        console.log('✓ Protected data accessed');
      } else {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Unauthorized' }));
        console.log('✗ Unauthorized access attempt');
      }
    }
    else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n🚀 Mock Spring Boot Server running on http://localhost:${PORT}`);
  console.log('\n📝 Test Credentials:');
  console.log('   Username: rass@example.com');
  console.log('   Password: password123');
  console.log('\n📍 Available endpoints:');
  console.log('   POST /api/auth/login');
  console.log('   POST /api/auth/refresh');
  console.log('   GET  /api/protected/data');
  console.log('\nPress Ctrl+C to stop\n');
});

