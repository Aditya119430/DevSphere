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
      const prompt = this.buildRepoQueryPrompt(query, context);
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
      const prompt = `Analyze the following Git commits and provide an executive summary.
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
      const prompt = `You are an expert code reviewer. Review the following pull request changes.
For each file, check for:
- Security vulnerabilities
- Performance issues
- Logic errors
- Missing error handling
- Test coverage gaps
- Code style and best practices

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
        return { summary: text, comments: [], score: { security: 7, performance: 7, maintainability: 7, testCoverage: 7 }, verdict: 'comment' };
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
      const prompt = `You are a senior debugger. Analyze this bug report and provide root cause analysis.

Bug Report:
${bugReport}

Repository Context:
${context ? JSON.stringify(context, null, 2) : 'N/A'}

Provide:
1. Root cause identification
2. Affected files and components
3. Step-by-step explanation
4. Proposed fix with code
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
      const prompt = `Generate comprehensive unit tests for the following code using ${framework}.
Include edge cases, error scenarios, and mock setups.

Code:
${code}

Generate production-quality tests with proper descriptions and assertions.`;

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
      const prompt = `Generate comprehensive ${format} documentation for the following code.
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
      const prompt = `Analyze this CI/CD build failure log and provide root cause analysis with fix suggestions.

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
- **JWT Refresh Token Race Condition Fix** — Implemented pessimistic row-level locking to prevent token duplication under high concurrency. \`refresh-token.service.ts\` was the primary target.
- **TOTP MFA Enrollment** — New multi-factor authentication system with QR code generation and backup code support. Added \`totp.controller.ts\`, \`totp.service.ts\`, and related entities.
- **Session Expiration Vulnerability Patch** (CVE-2026-4821) — Fixed session bypass by adding fingerprint validation and strict age checks.

#### OAuth & Identity
- **PKCE Callback Handler** — OAuth 2.0 PKCE support for mobile/SPA clients, modifying \`oauth.service.ts\` and adding \`pkce-callback.controller.ts\`.

#### Infrastructure
- **Redis Session Store Migration** — Replaced in-memory session store with Redis cluster for horizontal scalability.
- **Rate Limiting** — Added rate limiting guard to authentication endpoints (10 requests/min, 5-min block).

### ⚠️ Potential Concerns
1. **Refresh-token handling changed without corresponding test updates** — The race condition fix in \`refresh-token.service.ts\` modified critical token lifecycle logic, but no new tests were added for concurrent scenarios.
2. **TOTP verification window** — The MFA implementation uses \`window: 1\`, which accepts the previous and next TOTP tokens, doubling the attack surface.
3. **Session config change** — \`resave\` and \`saveUninitialized\` were changed to \`true\` for PKCE support, which may increase session storage overhead.

### 📈 Impact Assessment
| Area | Risk Level | Files Changed |
|------|-----------|--------------|
| Authentication | 🟡 Medium | 7 |
| OAuth | 🟢 Low | 3 |
| Session Management | 🟡 Medium | 4 |
| MFA | 🟢 Low | 4 |

### 🧪 Test Coverage Gap
- Missing: Concurrent refresh token tests
- Missing: TOTP expiration edge cases
- Missing: Redis failover session recovery tests`,
        source: 'demo',
      };
    }

    if (lq.includes('auth') || lq.includes('middleware') || lq.includes('how does')) {
      return {
        response: `## 🔐 Authentication Architecture — ${repo}

### Request Flow
\`\`\`
Client Request → AuthGuard → JWTService.verify() → SessionGuard → RateLimitGuard → Controller
\`\`\`

### Core Components

#### 1. AuthGuard (\`guards/auth.guard.ts\`)
The primary authentication gate. Extracts the JWT from the \`Authorization: Bearer <token>\` header, validates it using \`JWTService\`, and attaches the decoded user to the request context.

#### 2. SessionGuard (\`guards/session.guard.ts\`)
Secondary validation layer that checks:
- Session existence and user ID match
- Session age against maximum allowed lifetime
- Browser fingerprint consistency (IP + User-Agent hash)

#### 3. RateLimitGuard (\`guards/rate-limit.guard.ts\`)
Redis-backed rate limiter protecting auth endpoints:
- **10 requests per minute** per IP
- **5-minute block** after exceeding limit
- Uses \`rate-limiter-flexible\` with Redis store

#### 4. MFA Guard (\`guards/mfa.guard.ts\`)
Enforces TOTP verification for users with MFA enabled. Checks for a valid MFA token in the request body or a pre-verified MFA session flag.

### Token Lifecycle
1. **Login** → \`AuthService.login()\` → Issues access + refresh token pair
2. **Access** → Short-lived JWT (15 min), verified on each request
3. **Refresh** → Long-lived token (7 days), atomic refresh with row-level locking
4. **Revocation** → Token blacklisting via Redis + DB flag

### Recent Security Improvements
- CVE-2026-4821 session bypass patched
- Pessimistic locking on token refresh
- LRU cache for token validation (10K entries, 5-min TTL)`,
        source: 'demo',
      };
    }

    if (lq.includes('bug') || lq.includes('error') || lq.includes('memory') || lq.includes('leak')) {
      return {
        response: `## 🐛 Potential Issues Found in ${repo}

### Memory & Performance
1. **Service mesh sidecar memory leak** — Long-running pods with injected sidecars show unbounded memory growth. Fixed in recent commit by setting explicit resource limits (128Mi memory, 100m CPU).

2. **Token validation cache** — The LRU cache stores up to 10,000 decoded tokens with a 5-minute TTL. Under high traffic, cache eviction could cause CPU spikes from re-validation.

### Concurrency Issues
3. **Refresh token race condition** — Previously identified and fixed. Multiple concurrent requests could duplicate refresh tokens. Now uses pessimistic row-level locking.

### Security
4. **TOTP verification window** — Accepting adjacent time-step tokens (\`window: 1\`) trades security for usability. Consider making this configurable per user.

### Recommendations
- Add memory profiling to CI pipeline
- Implement circuit breaker for external OAuth providers
- Add structured logging for auth event audit trail`,
        source: 'demo',
      };
    }

    return {
      response: `## 💡 Repository Intelligence — ${repo}

I analyzed the \`${repo}\` repository and here's what I found:

### Repository Summary
- **Primary Language**: TypeScript (68%)
- **Architecture**: NestJS microservice with modular structure
- **Key Patterns**: Guards, Services, Controllers (NestJS DI)
- **Test Framework**: Jest with integration test suite

### Active Development Areas
1. **Multi-Factor Authentication** — TOTP enrollment and WebAuthn passkeys
2. **Token Security** — Refresh token hardening and LRU caching
3. **OAuth Enhancements** — PKCE flow for mobile clients
4. **Infrastructure** — Redis session store migration

### Code Quality Metrics
- **Test Coverage**: ~84%
- **Open Issues**: 23
- **Recent Commits** (7 days): 12
- **Active Contributors**: 5

Feel free to ask more specific questions like:
- *"What security vulnerabilities were fixed recently?"*
- *"Show me the authentication middleware flow"*
- *"Find potential memory leaks in workers"*`,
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
Some critical authentication logic was modified. Recommend reviewing test coverage for token handling and session management.`,
      source: 'demo',
    };
  }

  generateMockPRReview(prData) {
    return {
      summary: `PR #${prData.number} "${prData.title}" introduces ${prData.additions || 0} additions across ${prData.changed_files || prData.files?.length || 0} files. The changes appear well-structured but require attention to error handling and test coverage.`,
      comments: [
        { file: prData.files?.[0]?.filename || 'src/main.ts', line: 10, severity: 'warning', body: '⚠️ **Error handling**: Consider adding try-catch blocks for async operations to prevent unhandled promise rejections.' },
        { file: prData.files?.[0]?.filename || 'src/main.ts', line: 25, severity: 'info', body: '💡 **Suggestion**: Extract this logic into a separate utility function for better testability and reusability.' },
      ],
      score: { security: 7, performance: 8, maintainability: 7, testCoverage: 6 },
      verdict: 'comment',
    };
  }

  generateMockBugAnalysis(bugReport) {
    return {
      response: `## 🔍 Bug Investigation Report

### Root Cause Analysis
Based on the error description, the issue appears to originate from a race condition in the async request pipeline.

### Affected Components
- \`src/auth/jwt/refresh-token.service.ts\` — Token lifecycle management
- \`src/auth/guards/session.guard.ts\` — Session validation logic

### Step-by-Step Explanation
1. Multiple concurrent requests arrive with the same refresh token
2. Each request reads the token from the database simultaneously
3. Both requests pass the "not revoked" check
4. Both requests generate new token pairs
5. The first request completes successfully
6. The second request creates a duplicate token pair

### Proposed Fix
\`\`\`typescript
// Use pessimistic locking to prevent concurrent access
const stored = await this.tokenRepo
  .createQueryBuilder('token')
  .setLock('pessimistic_write')
  .where('token.token = :token', { token: refreshToken })
  .andWhere('token.revoked = false')
  .getOne();
\`\`\`

### Suggested Tests
\`\`\`typescript
it('should handle concurrent refresh token requests', async () => {
  const results = await Promise.allSettled([
    service.refreshToken(validToken),
    service.refreshToken(validToken),
  ]);
  const successes = results.filter(r => r.status === 'fulfilled');
  expect(successes.length).toBe(1);
});
\`\`\``,
      source: 'demo',
    };
  }

  generateMockTests(code, framework) {
    return {
      tests: `import { describe, it, expect, jest, beforeEach } from '@jest/globals';

// Auto-generated test suite

describe('Component Under Test', () => {
  let service;
  let mockDependency;

  beforeEach(() => {
    mockDependency = {
      findOne: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };
    service = new ServiceUnderTest(mockDependency);
  });

  describe('Core Functionality', () => {
    it('should handle valid input correctly', async () => {
      mockDependency.findOne.mockResolvedValue({ id: '1', status: 'active' });
      const result = await service.process({ id: '1' });
      expect(result).toBeDefined();
      expect(result.status).toBe('processed');
    });

    it('should throw on invalid input', async () => {
      await expect(service.process(null)).rejects.toThrow('Invalid input');
    });

    it('should handle not-found scenarios', async () => {
      mockDependency.findOne.mockResolvedValue(null);
      await expect(service.process({ id: 'missing' })).rejects.toThrow('Not found');
    });
  });

  describe('Edge Cases', () => {
    it('should handle concurrent requests', async () => {
      const results = await Promise.allSettled([
        service.process({ id: '1' }),
        service.process({ id: '1' }),
      ]);
      const successes = results.filter(r => r.status === 'fulfilled');
      expect(successes.length).toBeGreaterThanOrEqual(1);
    });

    it('should handle empty data', async () => {
      mockDependency.findOne.mockResolvedValue({ id: '1', data: [] });
      const result = await service.process({ id: '1' });
      expect(result.data).toEqual([]);
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      mockDependency.findOne.mockRejectedValue(new Error('Connection lost'));
      await expect(service.process({ id: '1' })).rejects.toThrow('Connection lost');
    });
  });
});`,
      source: 'demo',
    };
  }

  generateMockDocs(code, format) {
    return {
      docs: `# API Documentation

## Overview
This module provides core authentication and authorization functionality for the DevSphere platform.

## Endpoints

### POST /auth/login
Authenticates a user and returns a JWT token pair.

**Request Body:**
\`\`\`json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
\`\`\`

**Response (200):**
\`\`\`json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl...",
  "expiresIn": 900,
  "user": {
    "id": "usr_abc123",
    "email": "user@example.com",
    "roles": ["user"]
  }
}
\`\`\`

### POST /auth/refresh
Refreshes an expired access token using a valid refresh token.

**Request Body:**
\`\`\`json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl..."
}
\`\`\`

### POST /auth/mfa/totp/enroll
Enrolls a new TOTP device for MFA.

**Requires:** Valid access token (Bearer authentication)

**Response (200):**
\`\`\`json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCode": "data:image/png;base64,...",
  "backupCodes": ["A1B2C3D4", "E5F6G7H8", ...]
}
\`\`\`

## Error Codes
| Code | Description |
|------|-------------|
| 401  | Unauthorized — Invalid or expired token |
| 403  | Forbidden — Insufficient permissions |
| 429  | Too Many Requests — Rate limit exceeded |

## Architecture Notes
- Tokens use RS256 algorithm with rotatable key pairs
- Refresh tokens are stored with pessimistic locking
- Session fingerprinting prevents session hijacking`,
      source: 'demo',
    };
  }

  generateMockBuildAnalysis(logs, context) {
    if (logs && logs.includes('race detected')) {
      return {
        response: `## 🔴 Build Failure Analysis

### Failure: Data Race in Failover Controller

**Root Cause:** The \`MonitorHealth()\` method reads \`fc.primary\` without holding the \`failoverMu\` lock, while \`initiateFailover()\` writes to it under the lock. This creates a data race detected by Go's race detector.

**Location:** \`pkg/failover/controller.go:45\` (read) and \`pkg/failover/controller.go:87\` (write)

### Suggested Fix
\`\`\`go
func (fc *FailoverController) MonitorHealth(ctx context.Context) {
    for {
        select {
        case event := <-fc.healthCh:
            fc.failoverMu.RLock()
            isPrimary := event.Region == fc.primary
            fc.failoverMu.RUnlock()
            
            if event.Status == Unhealthy && isPrimary {
                fc.initiateFailover(ctx)
            }
        case <-ctx.Done():
            return
        }
    }
}
\`\`\`

### Prevention
- Enable \`-race\` flag in CI test configuration
- Add \`go vet\` to pre-commit hooks
- Consider using \`atomic.Value\` for the primary field if read-heavy`,
        source: 'demo',
      };
    }

    if (logs && (logs.includes('TOTP') || logs.includes('mfa'))) {
      return {
        response: `## 🔴 Build Failure Analysis

### Failure: TOTP MFA Integration Test

**Root Cause:** Test expects strict token expiration, but the TOTP service uses \`window: 1\`, which accepts tokens from the previous and next time steps. The test sends a recently-expired token expecting rejection, but the window setting accepts it.

**Location:** \`tests/integration/mfa-totp.spec.ts:67\`

### Suggested Fix
Either update the test to account for the window, or make the window configurable:

\`\`\`typescript
// Option 1: Fix the test
it('should reject expired TOTP tokens', async () => {
  // Use a token from 2+ time steps ago (beyond window=1)
  const expiredToken = generateTOTPForTime(Date.now() - 90000); // 90s ago
  await expect(service.verify(userId, expiredToken))
    .resolves.toBe(false);
});

// Option 2: Make window configurable
verify(userId: string, token: string, options = { window: 1 }): Promise<boolean> {
  return speakeasy.totp.verify({
    secret, encoding: 'base32', token,
    window: options.window,
  });
}
\`\`\`

### Impact
- Only affects the MFA feature branch
- Core authentication flow is unaffected
- Recommend fixing before merge to prevent production MFA bypass edge case`,
        source: 'demo',
      };
    }

    return {
      response: `## 🔴 Build Failure Analysis

### Failure Summary
The build failed during the test phase. Analysis suggests a test configuration or environment issue.

### Root Cause
Unable to determine exact root cause from provided logs. Common causes include:
1. Missing environment variables
2. Database connection timeout
3. Port conflicts in CI environment

### Recommendations
- Check CI environment variables are properly configured
- Verify all service dependencies are available
- Review recent changes to test configuration files
- Add retry logic for flaky integration tests`,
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
