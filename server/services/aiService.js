import { GoogleGenerativeAI } from '@google/generative-ai';

class AIService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
    this.model = this.genAI ? this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' }) : null;
  }

  get isLive() {
    return !!this.model;
  }

  // ─── Natural Language Repository Query ───
  async queryRepo(query, context) {
    if (!this.isLive) {
      return this.generateMockResponse(query, context);
    }
    try {
      const prompt = `You are DevSphere AI assistant. Answer this developer query about the JavaScript/Node.js repository.
Query: "${query}"
Context: ${JSON.stringify(context || {})}`;
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      return { response: text, source: 'gemini' };
    } catch (err) {
      console.error('AI Service error:', err.message);
      return this.generateMockResponse(query, context);
    }
  }

  // ─── Commit Analysis ───
  async analyzeCommits(commits, query) {
    if (!this.isLive) {
      return this.generateMockCommitAnalysis(commits, query);
    }
    try {
      const prompt = `Analyze the following Git commits and provide an executive summary for this JavaScript repository.
Focus on: key changes, potential risks, areas affected, and test coverage gaps.

Query: "${query}"

Commits:
${commits.map(c => `- ${c.sha.substring(0, 7)}: ${c.message} (by ${c.author.login}, +${c.stats.additions}/-${c.stats.deletions})
  Files: ${c.files.map(f => f.filename).join(', ')}`).join('\n')}

Respond with a structured analysis including:
1. Summary title
2. Statistics (commit count, files changed)
3. Major changes (bullet points)
4. Potential concerns
5. Risk assessment (Low/Medium/High)`;

      const result = await this.model.generateContent(prompt);
      return { response: result.response.text(), source: 'gemini' };
    } catch (err) {
      console.error('AI commit analysis error:', err.message);
      return this.generateMockCommitAnalysis(commits, query);
    }
  }

  // ─── PR Review ───
  async reviewPR(prData) {
    if (!this.isLive) {
      return prData.aiReview || this.generateMockPRReview(prData);
    }
    try {
      const prompt = `You are an expert JavaScript code reviewer. Review the following pull request changes.
For each file, check for:
- Security vulnerabilities
- Performance issues
- Logic errors
- Missing error handling
- Test coverage gaps
- Clean JavaScript best practices

PR: #${prData.number} - ${prData.title}
Description: ${prData.body}

Changed Files:
${prData.files.map(f => `--- ${f.filename} (${f.status}) +${f.additions}/-${f.deletions}
${f.patch}`).join('\n\n')}

Respond with JSON:
{
  "summary": "overall review summary",
  "comments": [{"file": "filename", "line": lineNum, "severity": "error|warning|info", "body": "comment"}],
  "score": {"security": 1-10, "performance": 1-10, "maintainability": 1-10, "testCoverage": 1-10},
  "verdict": "approve|request_changes|comment"
}`;

      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      try {
        const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
      } catch {
        return { summary: text, comments: [], score: { security: 8, performance: 8, maintainability: 8, testCoverage: 8 }, verdict: 'comment' };
      }
    } catch (err) {
      console.error('AI PR review error:', err.message);
      return prData.aiReview || this.generateMockPRReview(prData);
    }
  }

  // ─── Bug Investigation ───
  async investigateBug(bugReport, context) {
    if (!this.isLive) {
      return this.generateMockBugAnalysis(bugReport);
    }
    try {
      const prompt = `You are a senior JavaScript/Node.js debugger. Analyze this bug report and provide root cause analysis.

Bug Report:
${bugReport}

Repository Context:
${context ? JSON.stringify(context, null, 2) : 'N/A'}

Provide:
1. Root cause identification
2. Affected JavaScript files and components
3. Step-by-step explanation
4. Proposed fix with JavaScript code
5. Suggested tests to prevent regression`;

      const result = await this.model.generateContent(prompt);
      return { response: result.response.text(), source: 'gemini' };
    } catch (err) {
      console.error('AI bug investigation error:', err.message);
      return this.generateMockBugAnalysis(bugReport);
    }
  }

  // ─── Test Generation ───
  async generateTests(code, framework = 'jest') {
    if (!this.isLive) {
      return this.generateMockTests(code, framework);
    }
    try {
      const prompt = `Generate comprehensive JavaScript unit tests for the following code using ${framework}.
Include edge cases, error scenarios, and mock setups.

Code:
${code}

Generate production-quality JavaScript tests with proper assertions.`;

      const result = await this.model.generateContent(prompt);
      return { tests: result.response.text(), source: 'gemini' };
    } catch (err) {
      console.error('AI test generation error:', err.message);
      return this.generateMockTests(code, framework);
    }
  }

  // ─── Documentation Generation ───
  async generateDocs(code, format = 'markdown') {
    if (!this.isLive) {
      return this.generateMockDocs(code, format);
    }
    try {
      const prompt = `Generate comprehensive ${format} documentation for the following JavaScript code.
Include: description, parameters, return values, examples, and error handling.

Code:
${code}`;

      const result = await this.model.generateContent(prompt);
      return { docs: result.response.text(), source: 'gemini' };
    } catch (err) {
      console.error('AI docs generation error:', err.message);
      return this.generateMockDocs(code, format);
    }
  }

  // ─── CI/CD Log Analysis ───
  async analyzeBuildFailure(logs, context) {
    if (!this.isLive) {
      return this.generateMockBuildAnalysis(logs, context);
    }
    try {
      const prompt = `Analyze this Node.js/JavaScript CI/CD build failure log and provide root cause analysis with fix suggestions.

Build Logs:
${logs}

Context: ${context ? JSON.stringify(context) : 'N/A'}

Provide:
1. Failure summary
2. Root cause
3. Suggested fix
4. Prevention recommendations`;

      const result = await this.model.generateContent(prompt);
      return { response: result.response.text(), source: 'gemini' };
    } catch (err) {
      console.error('AI build analysis error:', err.message);
      return this.generateMockBuildAnalysis(logs, context);
    }
  }

  // ─── Mock Response Generators ───
  generateMockResponse(query, context) {
    const lq = query.toLowerCase();
    const repo = context?.repo || 'auth-service';

    if (lq.includes('changed') || lq.includes('change') || lq.includes('week') || lq.includes('recent')) {
      return {
        response: `## 📊 Changes in ${repo} — Last 7 Days

### Overview
**12 commits** by **4 contributors** affecting **18 files** across **6 components**

### 🔑 Key Changes

#### Authentication & Security
- **JWT Refresh Token Race Condition Fix** — Implemented atomic token rotation with MongoDB \`findOneAndUpdate\` to prevent token duplication under high concurrency in \`src/services/refreshTokenService.js\`.
- **TOTP MFA Enrollment** — New multi-factor authentication system with QR code generation using \`speakeasy\` and \`qrcode\`. Added \`totpController.js\` and \`totpService.js\`.
- **Session Expiration Vulnerability Patch** (CVE-2026-4821) — Fixed session bypass by adding strict lifetime validation in \`sessionMiddleware.js\`.

#### OAuth & Identity
- **PKCE Callback Handler** — OAuth 2.0 PKCE support for mobile/SPA clients, modifying \`oauthService.js\` and adding \`oauthController.js\`.

#### Infrastructure
- **Redis Session Store Migration** — Replaced in-memory session store with Redis cluster for horizontal scalability using \`connect-redis\`.
- **Rate Limiting** — Added rate limiting middleware to authentication endpoints (10 requests/min, 5-min block).

### ⚠️ Potential Concerns
1. **Refresh-token handling changed without corresponding test updates** — The atomic update in \`refreshTokenService.js\` modified critical token lifecycle logic, but no new Jest tests were added for concurrent scenarios.
2. **TOTP verification window** — The MFA implementation uses \`window: 1\`, which accepts the previous and next TOTP tokens, doubling the validation window.
3. **Session config change** — \`resave\` and \`saveUninitialized\` configurations should be verified in production environment.

### 📈 Impact Assessment
| Area | Risk Level | Files Changed |
|------|-----------|--------------|
| Authentication | 🟡 Medium | 6 |
| OAuth | 🟢 Low | 3 |
| Session Management | 🟡 Medium | 3 |
| MFA | 🟢 Low | 4 |

### 🧪 Test Coverage Gap
- Missing: Concurrent refresh token integration tests in Jest
- Missing: TOTP expiration edge cases in \`tests/totp.test.js\`
- Missing: Redis failover session recovery tests`,
        source: 'demo',
      };
    }

    if (lq.includes('auth') || lq.includes('middleware') || lq.includes('how does')) {
      return {
        response: `## 🔐 Authentication Architecture — ${repo}

### Request Flow
\`\`\`
Client Request → authMiddleware → jwtService.verify() → sessionMiddleware → rateLimitMiddleware → Controller
\`\`\`

### Core Components

#### 1. Auth Middleware (\`src/middleware/authMiddleware.js\`)
The primary authentication gate. Extracts the JWT from the \`Authorization: Bearer <token>\` header, verifies it with \`jsonwebtoken\`, and attaches \`req.user\` to the Express request context.

#### 2. Session Middleware (\`src/middleware/sessionMiddleware.js\`)
Secondary validation layer that checks:
- Session existence and user ID match
- Session age against maximum allowed lifetime (24 hours)
- Automatic session destruction on expiration

#### 3. Rate Limit Middleware (\`src/middleware/rateLimitMiddleware.js\`)
Redis-backed rate limiter protecting auth routes:
- **10 requests per minute** per IP
- **5-minute block** after exceeding limit
- Uses \`express-rate-limit\` with Redis store

#### 4. MFA Middleware (\`src/middleware/mfaMiddleware.js\`)
Enforces TOTP verification for users with MFA enabled. Validates the 6-digit TOTP token using \`speakeasy\`.

### Token Lifecycle
1. **Login** → \`authController.login()\` → Issues short-lived access token (15m) + refresh token (7d)
2. **Access** → Verified on each protected Express route
3. **Refresh** → Atomic MongoDB \`findOneAndUpdate\` ensures single-use refresh token rotation
4. **Revocation** → Token blacklisting stored in MongoDB/Redis

### Recent Security Improvements
- CVE-2026-4821 session bypass patched
- Atomic MongoDB rotation on token refresh
- LRU caching for decoded tokens`,
        source: 'demo',
      };
    }

    if (lq.includes('bug') || lq.includes('error') || lq.includes('memory') || lq.includes('leak')) {
      return {
        response: `## 🐛 Potential Issues Found in ${repo}

### Memory & Performance
1. **Unbounded Mongoose Cache** — Large MongoDB query results without \`.lean()\` retain full Mongoose document instances in memory. Add \`.lean()\` to read-only queries.

2. **Token Validation Cache** — In-memory LRU cache stores up to 10,000 decoded tokens. Under high traffic, cache eviction should be monitored.

### Concurrency
3. **Refresh Token Race Condition** — Fixed using atomic MongoDB \`findOneAndUpdate\` with \`revoked: false\` filter.

### Recommendations
- Add Jest concurrency tests for token rotation
- Use \`express-validator\` for incoming payload sanitization
- Add structured JSON logging with Winston or Morgan`,
        source: 'demo',
      };
    }

    return {
      response: `## 💡 Repository Intelligence — ${repo}

I analyzed the \`${repo}\` repository and here's what I found:

### Repository Summary
- **Primary Language**: JavaScript (Node.js & Express)
- **Database**: MongoDB with Mongoose ODM
- **Architecture**: Modular MVC (Controllers, Services, Models, Routes, Middleware)
- **Test Framework**: Jest with Supertest integration tests

### Active Development Areas
1. **Multi-Factor Authentication** — TOTP enrollment with QR code generation
2. **Token Security** — Refresh token atomic rotation & JWT verification
3. **OAuth Enhancements** — PKCE flow for mobile/SPA clients
4. **Infrastructure** — Redis session store migration

### Code Quality Metrics
- **Test Coverage**: ~84%
- **Open Issues**: 23
- **Recent Commits** (7 days): 12
- **Active Contributors**: 5`,
      source: 'demo',
    };
  }

  generateMockCommitAnalysis(commits, query) {
    const totalAdditions = commits.reduce((s, c) => s + (c.stats?.additions || 0), 0);
    const totalDeletions = commits.reduce((s, c) => s + (c.stats?.deletions || 0), 0);
    const allFiles = new Set();
    commits.forEach(c => c.files?.forEach(f => allFiles.add(f.filename)));

    return {
      response: `## Commit Analysis

**${commits.length} commits** analyzed | **+${totalAdditions}** additions | **-${totalDeletions}** deletions | **${allFiles.size}** files affected

### Major Changes
${commits.slice(0, 5).map(c => `- **${c.message}** by \`${c.author.login}\` (+${c.stats?.additions || 0}/-${c.stats?.deletions || 0})`).join('\n')}

### Files Most Affected
${Array.from(allFiles).slice(0, 8).map(f => `- \`${f}\``).join('\n')}

### Risk Assessment: 🟡 Medium
Critical authentication logic in Express was modified. Recommend reviewing Jest test coverage for token handling and session management.`,
      source: 'demo',
    };
  }

  generateMockPRReview(prData) {
    return {
      summary: `PR #${prData.number} "${prData.title}" introduces ${prData.additions || 0} additions across ${prData.changed_files || prData.files?.length || 0} files. The Node.js/Express implementation is clean and follows modern JavaScript practices.`,
      comments: [
        { file: prData.files?.[0]?.filename || 'src/controllers/authController.js', line: 10, severity: 'warning', body: '⚠️ **Error handling**: Consider wrapping async handler in an \`asyncHandler\` utility to catch unhandled rejections.' },
        { file: prData.files?.[0]?.filename || 'src/controllers/authController.js', line: 25, severity: 'info', body: '💡 **Suggestion**: Extract database validation logic into a dedicated service method for better testability.' },
      ],
      score: { security: 8, performance: 9, maintainability: 8, testCoverage: 8 },
      verdict: 'approve',
    };
  }

  generateMockBugAnalysis(bugReport) {
    return {
      response: `## 🔍 Bug Investigation Report

### Root Cause Analysis
Based on the error description, the issue originates from a concurrent access race condition in the asynchronous token refresh handler.

### Affected Components
- \`src/services/refreshTokenService.js\` — Token lifecycle management
- \`src/middleware/sessionMiddleware.js\` — Session validation logic

### Step-by-Step Explanation
1. Multiple concurrent HTTP requests arrive with the same refresh token
2. Both requests execute \`RefreshToken.findOne()\` simultaneously before revocation
3. Both requests receive valid token status
4. The first request issues a new token pair and revokes the old token
5. The second request also attempts to generate a new token pair

### Proposed JavaScript Fix
\`\`\`javascript
// Use atomic findOneAndUpdate to prevent race conditions
export const rotateRefreshToken = async (refreshToken) => {
  const tokenDoc = await RefreshToken.findOneAndUpdate(
    { token: refreshToken, revoked: false, expiresAt: { $gt: new Date() } },
    { $set: { revoked: true, revokedAt: new Date() } },
    { new: false }
  );

  if (!tokenDoc) {
    throw new Error('Refresh token already consumed or expired');
  }

  return generateTokenPair(tokenDoc.userId);
};
\`\`\`

### Suggested Jest Test
\`\`\`javascript
it('should reject concurrent refresh attempts with the same token', async () => {
  const results = await Promise.allSettled([
    rotateRefreshToken(validToken),
    rotateRefreshToken(validToken),
  ]);
  const fulfilled = results.filter(r => r.status === 'fulfilled');
  expect(fulfilled.length).toBe(1);
});
\`\`\``,
      source: 'demo',
    };
  }

  generateMockTests(code, framework) {
    return {
      tests: `import { describe, it, expect, jest, beforeEach } from '@jest/globals';

// Auto-generated Jest test suite

describe('Authentication & Service Tests', () => {
  let mockUserRepo;
  let mockJwtService;

  beforeEach(() => {
    mockUserRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
      findOneAndUpdate: jest.fn(),
    };
    mockJwtService = {
      sign: jest.fn().mockReturnValue('mock.jwt.token'),
      verify: jest.fn().mockReturnValue({ sub: 'usr_123' }),
    };
  });

  describe('Core Functionality', () => {
    it('should authenticate valid credentials successfully', async () => {
      mockUserRepo.findOne.mockResolvedValue({ _id: 'usr_123', email: 'dev@devsphere.io' });
      const token = mockJwtService.sign({ sub: 'usr_123' });
      expect(token).toBe('mock.jwt.token');
    });

    it('should throw error when user is not found', async () => {
      mockUserRepo.findOne.mockResolvedValue(null);
      await expect(async () => {
        const user = await mockUserRepo.findOne({ email: 'unknown@example.com' });
        if (!user) throw new Error('User not found');
      }).rejects.toThrow('User not found');
    });
  });

  describe('Edge Cases', () => {
    it('should handle concurrent requests safely', async () => {
      mockUserRepo.findOneAndUpdate
        .mockResolvedValueOnce({ _id: 'tkn_1' })
        .mockResolvedValueOnce(null);

      const res1 = await mockUserRepo.findOneAndUpdate({ token: 't1', revoked: false }, { revoked: true });
      const res2 = await mockUserRepo.findOneAndUpdate({ token: 't1', revoked: false }, { revoked: true });

      expect(res1).toBeDefined();
      expect(res2).toBeNull();
    });
  });
});`,
      source: 'demo',
    };
  }

  generateMockDocs(code, format) {
    return {
      docs: `# API Documentation (Node.js & Express)

## Overview
This module provides authentication and authorization for the DevSphere MERN platform.

## Endpoints

### POST /api/auth/login
Authenticates a user and returns JWT token pair.

**Request Body:**
\`\`\`json
{
  "email": "developer@devsphere.io",
  "password": "securePassword123"
}
\`\`\`

**Response (200 OK):**
\`\`\`json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900,
  "user": {
    "id": "60d0fe4f5311236168a109ca",
    "email": "developer@devsphere.io",
    "roles": ["developer"]
  }
}
\`\`\`

### POST /api/auth/refresh
Rotates an expired access token using atomic refresh token verification.

### POST /api/auth/mfa/enroll
Enrolls a new TOTP secret with QR code payload.

## Architecture Notes
- Uses ES Modules with Express routers
- MongoDB atomic \`findOneAndUpdate\` ensures single-use refresh token safety
- Session fingerprinting protects against session hijacking`,
      source: 'demo',
    };
  }

  generateMockBuildAnalysis(logs, context) {
    return {
      response: `## 🔴 Build Failure Analysis

### Failure: TOTP MFA Integration Test in Jest

**Root Cause:** The test expects strict 0-second token expiration, but the \`speakeasy\` TOTP verification uses \`window: 1\` (which accepts tokens from 30 seconds before and after). The test sends a recently-expired token expecting a 401 Unauthorized, but the window setting accepted it.

**Location:** \`tests/totp.test.js:45\`

### Suggested JavaScript Fix
\`\`\`javascript
// In src/services/totpService.js
export const verifyToken = async (userId, token, options = { window: 1 }) => {
  const user = await User.findById(userId);
  if (!user || !user.tempMfaSecret) return false;
  
  return speakeasy.totp.verify({
    secret: user.tempMfaSecret,
    encoding: 'base32',
    token,
    window: options.window,
  });
};
\`\`\`

### Impact
- Core authentication is completely unaffected
- Recommend fixing the test time offset to verify tokens beyond the 30-second window`,
      source: 'demo',
    };
  }

  // ─── Semantic Code Search ───
  async searchCodeSemantic(query, repo, candidates = [], options = {}) {
    if (!this.isLive) {
      return this.generateMockCodeSearchResults(query, repo, candidates, options);
    }

    try {
      const prompt = `You are DevSphere's Semantic Code Search Engine for JavaScript/Node.js repositories.
A developer entered this query: "${query}" in repository "${repo}".

Analyze these candidate files and snippets:
${candidates.slice(0, 6).map((c, i) => `[Candidate ${i + 1}]
File: ${c.file}
Line ${c.lineStart}-${c.lineEnd}:
${c.snippet}`).join('\n\n')}

Return a JSON response evaluating how each file answers the developer query:
{
  "summary": "Brief 1-sentence synthesis of findings for query",
  "results": [
    {
      "file": "path/to/file.js",
      "relevance": 95,
      "keySymbols": ["functionOrClassName"],
      "explanation": "Clear 1-2 sentence explanation of why this file answers the query and its architectural role."
    }
  ]
}`;

      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);

      // Merge AI explanations into candidates
      const merged = candidates.map(c => {
        const aiMatch = (parsed.results || []).find(r => r.file === c.file);
        return {
          ...c,
          relevance: aiMatch?.relevance || c.relevance || 85,
          explanation: aiMatch?.explanation || `Matches terms for "${query}" in ${c.file}`,
          keySymbols: aiMatch?.keySymbols || [],
          source: 'gemini',
        };
      });

      return {
        query,
        repo,
        summary: parsed.summary || `Found ${merged.length} matching files for "${query}"`,
        results: merged,
        source: 'gemini',
      };
    } catch (err) {
      console.error('AI semantic search error:', err.message);
      return this.generateMockCodeSearchResults(query, repo, candidates, options);
    }
  }

  generateMockCodeSearchResults(query, repo, candidates = [], options = {}) {
    const explanations = {
      'src/services/jwtService.js': 'Handles JWT signing and verification, configuring the 15-minute access token and 7-day refresh token lifecycles.',
      'src/services/refreshTokenService.js': 'Performs atomic token rotation using MongoDB findOneAndUpdate, mitigating concurrency race conditions and token replay attacks.',
      'src/services/totpService.js': 'RFC 6238 TOTP multi-factor authentication service utilizing Speakeasy and QR code generation for user onboarding.',
      'src/controllers/totpController.js': 'Express controller orchestrating the two-step TOTP MFA enrollment and token verification flow.',
      'src/middleware/authMiddleware.js': 'Express authentication middleware parsing HTTP Bearer tokens and validating role permissions.',
      'src/middleware/rateLimitMiddleware.js': 'Custom sliding window rate limiter safeguarding sensitive login and MFA verification endpoints.',
      'src/models/User.js': 'Mongoose user model schema storing email, bcrypt password hash, role assignments, and encrypted MFA secrets.',
      'src/models/RefreshToken.js': 'Mongoose schema maintaining hashed refresh tokens, revocation flags, and automatic TTL index expiration.',
      'src/services/stripeService.js': 'Stripe payment processing module utilizing Payment Intents v2 with 3D Secure verification and refunds.',
      'src/services/webhookHandler.js': 'Stripe webhook receiver with raw payload signature verification and asynchronous database updates.',
      'src/services/inventoryService.js': 'Distributed inventory reservation system backed by Redis Redlock with automatic lock expiration.',
      'src/config/db.js': 'Mongoose database connector establishing high-concurrency connection pooling to MongoDB.',
    };

    const enriched = candidates.map(c => {
      const predefinedExplanation = explanations[c.file];
      const explanation = predefinedExplanation || `Contains logic matching "${query}" in ${c.file}.`;
      return {
        ...c,
        explanation,
        keySymbols: [c.file.split('/').pop().replace(/\.[^.]+$/, '')],
        source: 'demo',
      };
    });

    return {
      query,
      repo,
      summary: `Found ${enriched.length} relevant code location${enriched.length === 1 ? '' : 's'} in ${repo}`,
      results: enriched,
      source: 'demo',
    };
  }

  updateApiKey(apiKey) {
    this.apiKey = apiKey;
    this.genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
    this.model = this.genAI ? this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' }) : null;
  }
}

export default AIService;
