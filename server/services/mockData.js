// DevSphere Mock Data — 100% Pure JavaScript (MERN Stack: MongoDB, Express, React, Node.js)

const DEMO_REPOS = [
  {
    id: 1,
    name: 'auth-service',
    full_name: 'devsphere-org/auth-service',
    description: 'Enterprise authentication & authorization service with JWT, OAuth 2.0, RBAC, and multi-factor support built with Node.js & Express.',
    language: 'JavaScript',
    stargazers_count: 1247,
    forks_count: 318,
    open_issues_count: 23,
    watchers_count: 89,
    default_branch: 'main',
    visibility: 'private',
    created_at: '2024-03-15T10:30:00Z',
    updated_at: '2026-08-28T14:22:00Z',
    pushed_at: '2026-08-28T14:22:00Z',
    size: 4820,
    topics: ['nodejs', 'express', 'mongodb', 'authentication', 'jwt', 'oauth2', 'rbac'],
    languages: { JavaScript: 85, HTML: 6, CSS: 5, Dockerfile: 4 },
    branches: ['main', 'develop', 'feature/mfa-totp', 'feature/passkey-support', 'hotfix/token-refresh', 'release/v2.4.0'],
    contributors: [
      { login: 'sarah-chen', avatar: 'SC', contributions: 342 },
      { login: 'alex-kumar', avatar: 'AK', contributions: 218 },
      { login: 'mike-johnson', avatar: 'MJ', contributions: 156 },
      { login: 'emma-wilson', avatar: 'EW', contributions: 89 },
      { login: 'dev-bot', avatar: 'DB', contributions: 67 },
    ],
    health: { score: 87, issues: 'Low', coverage: '84%', vulnerabilities: 2 },
  },
  {
    id: 2,
    name: 'payment-gateway',
    full_name: 'devsphere-org/payment-gateway',
    description: 'PCI-compliant payment processing microservice supporting Stripe, PayPal, and webhooks with real-time fraud detection.',
    language: 'JavaScript',
    stargazers_count: 892,
    forks_count: 201,
    open_issues_count: 15,
    watchers_count: 67,
    default_branch: 'main',
    visibility: 'private',
    created_at: '2024-06-20T08:00:00Z',
    updated_at: '2026-08-27T09:15:00Z',
    pushed_at: '2026-08-27T09:15:00Z',
    size: 3210,
    topics: ['payments', 'stripe', 'nodejs', 'express', 'mongodb', 'fraud-detection'],
    languages: { JavaScript: 88, Shell: 5, Dockerfile: 4, YAML: 3 },
    branches: ['main', 'develop', 'feature/stripe-v2', 'feature/3ds-v2', 'bugfix/refund-race-condition'],
    contributors: [
      { login: 'alex-kumar', avatar: 'AK', contributions: 287 },
      { login: 'sarah-chen', avatar: 'SC', contributions: 134 },
      { login: 'jordan-lee', avatar: 'JL', contributions: 112 },
      { login: 'priya-patel', avatar: 'PP', contributions: 98 },
    ],
    health: { score: 92, issues: 'None', coverage: '91%', vulnerabilities: 0 },
  },
  {
    id: 3,
    name: 'ecommerce-api',
    full_name: 'devsphere-org/ecommerce-api',
    description: 'High-throughput MERN e-commerce backend with product catalog, order management, inventory sync, and Redis caching.',
    language: 'JavaScript',
    stargazers_count: 2105,
    forks_count: 567,
    open_issues_count: 41,
    watchers_count: 178,
    default_branch: 'main',
    visibility: 'public',
    created_at: '2023-11-01T12:00:00Z',
    updated_at: '2026-08-28T18:45:00Z',
    pushed_at: '2026-08-28T18:45:00Z',
    size: 8920,
    topics: ['mern', 'nodejs', 'express', 'mongodb', 'redis', 'rest-api'],
    languages: { JavaScript: 90, HTML: 4, CSS: 3, Dockerfile: 3 },
    branches: ['main', 'develop', 'feature/inventory-lock', 'feature/graphql-gateway', 'release/v3.0.0'],
    contributors: [
      { login: 'mike-johnson', avatar: 'MJ', contributions: 456 },
      { login: 'emma-wilson', avatar: 'EW', contributions: 321 },
      { login: 'sarah-chen', avatar: 'SC', contributions: 178 },
      { login: 'alex-kumar', avatar: 'AK', contributions: 145 },
      { login: 'jordan-lee', avatar: 'JL', contributions: 89 },
      { login: 'dev-bot', avatar: 'DB', contributions: 234 },
    ],
    health: { score: 78, issues: 'Medium', coverage: '72%', vulnerabilities: 5 },
  },
];

const DEMO_COMMITS = {
  'auth-service': [
    {
      sha: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0',
      message: 'feat: implement TOTP-based MFA enrollment flow',
      author: { login: 'sarah-chen', avatar: 'SC', date: '2026-08-28T14:22:00Z' },
      stats: { additions: 342, deletions: 45, total: 387 },
      files: [
        { filename: 'src/controllers/totpController.js', status: 'added', additions: 128, deletions: 0, patch: '+import { generateSecret, verifyToken, enableMFA } from \'../services/totpService.js\';\n+\n+export const enrollTOTP = async (req, res) => {\n+  try {\n+    const { secret, qrCode, backupCodes } = await generateSecret(req.user.id);\n+    return res.json({ secret, qrCode, backupCodes });\n+  } catch (err) {\n+    return res.status(500).json({ error: err.message });\n+  }\n+};\n+\n+export const verifyTOTP = async (req, res) => {\n+  try {\n+    const { token } = req.body;\n+    const isValid = await verifyToken(req.user.id, token);\n+    if (!isValid) return res.status(401).json({ error: \'Invalid TOTP token\' });\n+    await enableMFA(req.user.id);\n+    return res.json({ mfaEnabled: true });\n+  } catch (err) {\n+    return res.status(500).json({ error: err.message });\n+  }\n+};' },
        { filename: 'src/services/totpService.js', status: 'added', additions: 95, deletions: 0, patch: '+import speakeasy from \'speakeasy\';\n+import QRCode from \'qrcode\';\n+import User from \'../models/User.js\';\n+\n+export const generateSecret = async (userId) => {\n+  const secret = speakeasy.generateSecret({\n+    name: `DevSphere:${userId}`,\n+    issuer: \'DevSphere Platform\'\n+  });\n+  const qrCode = await QRCode.toDataURL(secret.otpauth_url);\n+  await User.findByIdAndUpdate(userId, { tempMfaSecret: secret.base32 });\n+  return { secret: secret.base32, qrCode };\n+};\n+\n+export const verifyToken = async (userId, token) => {\n+  const user = await User.findById(userId);\n+  if (!user || !user.tempMfaSecret) return false;\n+  return speakeasy.totp.verify({\n+    secret: user.tempMfaSecret,\n+    encoding: \'base32\',\n+    token,\n+    window: 1\n+  });\n+};' },
        { filename: 'src/routes/authRoutes.js', status: 'modified', additions: 8, deletions: 2, patch: ' import express from \'express\';\n import { login, register } from \'../controllers/authController.js\';\n+import { enrollTOTP, verifyTOTP } from \'../controllers/totpController.js\';\n+import { authMiddleware } from \'../middleware/authMiddleware.js\';\n \n const router = express.Router();\n router.post(\'/login\', login);\n router.post(\'/register\', register);\n+router.post(\'/mfa/enroll\', authMiddleware, enrollTOTP);\n+router.post(\'/mfa/verify\', authMiddleware, verifyTOTP);' },
        { filename: 'tests/totp.test.js', status: 'added', additions: 111, deletions: 0, patch: '+import { describe, it, expect } from \'@jest/globals\';\n+import { generateSecret, verifyToken } from \'../src/services/totpService.js\';\n+\n+describe(\'TOTP MFA Flow\', () => {\n+  it(\'should generate a valid TOTP secret and QR code\', async () => {\n+    const result = await generateSecret(\'user-123\');\n+    expect(result.secret).toBeDefined();\n+    expect(result.qrCode).toContain(\'data:image/png;base64\');\n+  });\n+});' },
      ],
    },
    {
      sha: 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1',
      message: 'fix: resolve JWT refresh token race condition under high concurrency',
      author: { login: 'alex-kumar', avatar: 'AK', date: '2026-08-28T11:05:00Z' },
      stats: { additions: 87, deletions: 34, total: 121 },
      files: [
        { filename: 'src/services/refreshTokenService.js', status: 'modified', additions: 52, deletions: 23, patch: ' export const refreshAccessToken = async (refreshToken) => {\n-  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);\n-  const stored = await RefreshToken.findOne({ token: refreshToken });\n-  if (!stored) throw new Error(\'Invalid refresh token\');\n+  // Atomic token rotation using MongoDB findOneAndUpdate\n+  const stored = await RefreshToken.findOneAndUpdate(\n+    { token: refreshToken, revoked: false, expiresAt: { $gt: new Date() } },\n+    { $set: { revoked: true, revokedAt: new Date() } },\n+    { new: false }\n+  );\n+\n+  if (!stored) {\n+    throw new Error(\'Token already consumed or expired\');\n+  }\n+\n+  const newTokens = await generateTokenPair(stored.userId);\n+  return newTokens;\n };' },
        { filename: 'src/models/RefreshToken.js', status: 'modified', additions: 5, deletions: 2, patch: ' const refreshTokenSchema = new mongoose.Schema({\n   userId: { type: mongoose.Schema.Types.ObjectId, ref: \'User\', required: true },\n   token: { type: String, required: true, index: true },\n+  revoked: { type: Boolean, default: false, index: true },\n+  revokedAt: { type: Date },\n   expiresAt: { type: Date, required: true },\n });' },
      ],
    },
    {
      sha: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2',
      message: 'feat: add OAuth 2.0 PKCE callback handler for mobile clients',
      author: { login: 'emma-wilson', avatar: 'EW', date: '2026-08-27T16:30:00Z' },
      stats: { additions: 156, deletions: 12, total: 168 },
      files: [
        { filename: 'src/controllers/oauthController.js', status: 'added', additions: 89, deletions: 0, patch: '+import { exchangePKCECode } from \'../services/oauthService.js\';\n+\n+export const handleOAuthCallback = async (req, res) => {\n+  const { code, state } = req.query;\n+  const codeVerifier = req.session.codeVerifier;\n+  if (!codeVerifier) return res.status(400).json({ error: \'Missing PKCE code verifier\' });\n+\n+  const tokens = await exchangePKCECode(code, codeVerifier);\n+  return res.json(tokens);\n+};' },
        { filename: 'src/services/oauthService.js', status: 'modified', additions: 45, deletions: 8, patch: ' export const exchangePKCECode = async (code, codeVerifier) => {\n   const payload = {\n     code,\n     client_id: process.env.OAUTH_CLIENT_ID,\n     redirect_uri: process.env.OAUTH_REDIRECT_URI,\n     grant_type: \'authorization_code\',\n+    code_verifier: codeVerifier,\n   };\n   const response = await axios.post(process.env.OAUTH_TOKEN_URL, payload);\n   return response.data;\n };' },
      ],
    },
    {
      sha: 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3',
      message: 'refactor: migrate session store from in-memory to Redis cluster',
      author: { login: 'sarah-chen', avatar: 'SC', date: '2026-08-27T10:15:00Z' },
      stats: { additions: 78, deletions: 45, total: 123 },
      files: [
        { filename: 'src/config/redisSession.js', status: 'added', additions: 56, deletions: 0, patch: '+import session from \'express-session\';\n+import RedisStore from \'connect-redis\';\n+import { createClient } from \'redis\';\n+\n+export const initSessionMiddleware = async () => {\n+  const redisClient = createClient({ url: process.env.REDIS_URL || \'redis://localhost:6379\' });\n+  await redisClient.connect();\n+  return session({\n+    store: new RedisStore({ client: redisClient, prefix: \'devsphere:sess:\' }),\n+    secret: process.env.SESSION_SECRET,\n+    resave: false,\n+    saveUninitialized: false,\n+    cookie: { secure: process.env.NODE_ENV === \'production\', maxAge: 86400000 },\n+  });\n+};' },
      ],
    },
    {
      sha: 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4',
      message: 'fix: patch session expiration bypass vulnerability (CVE-2026-4821)',
      author: { login: 'mike-johnson', avatar: 'MJ', date: '2026-08-26T22:00:00Z' },
      stats: { additions: 34, deletions: 8, total: 42 },
      files: [
        { filename: 'src/middleware/sessionMiddleware.js', status: 'modified', additions: 24, deletions: 6, patch: ' export const validateSession = (req, res, next) => {\n-  if (req.session && req.session.userId) return next();\n+  if (!req.session || !req.session.userId) {\n+    return res.status(401).json({ error: \'Unauthorized session\' });\n+  }\n+\n+  const sessionAge = Date.now() - req.session.createdAt;\n+  if (sessionAge > 24 * 60 * 60 * 1000) {\n+    req.session.destroy();\n+    return res.status(401).json({ error: \'Session expired\' });\n+  }\n   return next();\n };' },
      ],
    },
  ],
  'payment-gateway': [
    {
      sha: 'pg01a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9',
      message: 'feat: integrate Stripe Payment Intents v2 with 3D Secure verification',
      author: { login: 'alex-kumar', avatar: 'AK', date: '2026-08-28T09:15:00Z' },
      stats: { additions: 189, deletions: 67, total: 256 },
      files: [
        { filename: 'src/services/stripeService.js', status: 'modified', additions: 105, deletions: 42, patch: '-export const createCharge = async (amount, currency, customerId) => {\n-  return stripe.charges.create({ amount, currency, customer: customerId });\n-};\n+export const createPaymentIntent = async (amount, currency, customerId, options = {}) => {\n+  const intent = await stripe.paymentIntents.create({\n+    amount,\n+    currency,\n+    customer: customerId,\n+    payment_method_types: [\'card\'],\n+    confirm: options.autoConfirm || false,\n+    metadata: { orderId: options.orderId, source: \'devsphere-gateway\' },\n+  });\n+  return intent;\n+};' },
      ],
    },
  ],
  'ecommerce-api': [
    {
      sha: 'ec01a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9',
      message: 'feat: implement distributed inventory lock using Redis redlock',
      author: { login: 'mike-johnson', avatar: 'MJ', date: '2026-08-28T18:45:00Z' },
      stats: { additions: 312, deletions: 45, total: 357 },
      files: [
        { filename: 'src/services/inventoryService.js', status: 'added', additions: 180, deletions: 0, patch: '+import Redlock from \'redlock\';\n+import { redisClient } from \'../config/redis.js\';\n+\n+const redlock = new Redlock([redisClient], { retryCount: 3, retryDelay: 200 });\n+\n+export const reserveStock = async (productId, quantity) => {\n+  const lock = await redlock.acquire([`locks:product:${productId}`], 3000);\n+  try {\n+    const product = await Product.findById(productId);\n+    if (product.stock < quantity) throw new Error(\'Insufficient inventory\');\n+    product.stock -= quantity;\n+    await product.save();\n+    return product;\n+  } finally {\n+    await lock.release();\n+  }\n+};' },
      ],
    },
  ],
};

const DEMO_PULL_REQUESTS = {
  'auth-service': [
    {
      number: 147,
      title: 'feat: TOTP-based Multi-Factor Authentication',
      state: 'open',
      author: { login: 'sarah-chen', avatar: 'SC' },
      created_at: '2026-08-27T10:00:00Z',
      updated_at: '2026-08-28T14:22:00Z',
      base: 'main',
      head: 'feature/mfa-totp',
      body: '## Summary\\nImplements TOTP-based MFA enrollment and verification flow in Node.js/Express.\\n\\n## Changes\\n- New TOTP controller and service\\n- QR code generation using speakeasy and qrcode\\n- Express auth middleware integration\\n- Jest test suite with 100% coverage',
      labels: ['enhancement', 'security', 'needs-review'],
      reviewers: ['alex-kumar', 'mike-johnson'],
      additions: 560,
      deletions: 45,
      changed_files: 6,
      mergeable: true,
      checks: { total: 5, passed: 4, failed: 1, pending: 0 },
      files: [
        { filename: 'src/controllers/totpController.js', status: 'added', additions: 128, deletions: 0, patch: '+import { generateSecret, verifyToken, enableMFA } from \'../services/totpService.js\';\n+\n+export const enrollTOTP = async (req, res) => {\n+  try {\n+    const { secret, qrCode } = await generateSecret(req.user.id);\n+    return res.json({ secret, qrCode });\n+  } catch (err) {\n+    return res.status(500).json({ error: err.message });\n+  }\n+};\n+\n+export const verifyTOTP = async (req, res) => {\n+  try {\n+    const { token } = req.body;\n+    const isValid = await verifyToken(req.user.id, token);\n+    if (!isValid) return res.status(401).json({ error: \'Invalid TOTP token\' });\n+    await enableMFA(req.user.id);\n+    return res.json({ mfaEnabled: true });\n+  } catch (err) {\n+    return res.status(500).json({ error: err.message });\n+  }\n+};' },
        { filename: 'src/services/totpService.js', status: 'added', additions: 156, deletions: 0, patch: '+import speakeasy from \'speakeasy\';\n+import QRCode from \'qrcode\';\n+import User from \'../models/User.js\';\n+\n+export const generateSecret = async (userId) => {\n+  const secret = speakeasy.generateSecret({\n+    name: `DevSphere:${userId}`,\n+    issuer: \'DevSphere Platform\',\n+  });\n+  const qrCode = await QRCode.toDataURL(secret.otpauth_url);\n+  await User.findByIdAndUpdate(userId, { tempMfaSecret: secret.base32 });\n+  return { secret: secret.base32, qrCode };\n+};\n+\n+export const verifyToken = async (userId, token) => {\n+  const user = await User.findById(userId);\n+  if (!user || !user.tempMfaSecret) return false;\n+  return speakeasy.totp.verify({\n+    secret: user.tempMfaSecret,\n+    encoding: \'base32\',\n+    token,\n+    window: 1,\n+  });\n+};' },
        { filename: 'src/routes/authRoutes.js', status: 'modified', additions: 12, deletions: 4, patch: ' import express from \'express\';\n+import { enrollTOTP, verifyTOTP } from \'../controllers/totpController.js\';\n+import { authMiddleware } from \'../middleware/authMiddleware.js\';\n \n const router = express.Router();\n+router.post(\'/mfa/enroll\', authMiddleware, enrollTOTP);\n+router.post(\'/mfa/verify\', authMiddleware, verifyTOTP);\n export default router;' },
      ],
      aiReview: {
        summary: 'This PR implements TOTP-based MFA in Express with good security practices. Secret encryption and QR code generation look solid. However, rate limiting on the verify endpoint and configurable verification window need attention.',
        comments: [
          { file: 'src/controllers/totpController.js', line: 18, severity: 'warning', body: '⚠️ **Missing rate limiting**: The verify endpoint should have rate limiting middleware to prevent brute-force attacks on TOTP tokens.' },
          { file: 'src/services/totpService.js', line: 20, severity: 'error', body: '🔴 **Security concern**: `window: 1` allows the previous and next TOTP tokens. Document this trade-off or make window duration configurable.' },
          { file: 'src/models/User.js', line: 12, severity: 'info', body: '💡 **Suggestion**: Make sure the temporary MFA secret is hashed before persisting to MongoDB.' },
        ],
        score: { security: 8, performance: 9, maintainability: 8, testCoverage: 8 },
        verdict: 'request_changes',
      },
    },
    {
      number: 145,
      title: 'fix: JWT refresh token race condition',
      state: 'merged',
      author: { login: 'alex-kumar', avatar: 'AK' },
      created_at: '2026-08-26T09:00:00Z',
      updated_at: '2026-08-28T11:10:00Z',
      base: 'main',
      head: 'hotfix/token-refresh',
      body: '## Problem\\nUnder high concurrency, multiple requests could use the same refresh token simultaneously.\\n\\n## Solution\\nImplemented atomic rotation with MongoDB findOneAndUpdate.',
      labels: ['bug', 'security', 'priority-high'],
      reviewers: ['sarah-chen'],
      additions: 87,
      deletions: 34,
      changed_files: 2,
      mergeable: null,
      checks: { total: 5, passed: 5, failed: 0, pending: 0 },
      files: [],
      aiReview: null,
    },
  ],
  'payment-gateway': [
    {
      number: 89,
      title: 'feat: Stripe Payment Intents v2 with 3D Secure',
      state: 'open',
      author: { login: 'alex-kumar', avatar: 'AK' },
      created_at: '2026-08-27T08:00:00Z',
      updated_at: '2026-08-28T09:20:00Z',
      base: 'main',
      head: 'feature/3ds-v2',
      body: '## Summary\\nMigrate from legacy Charges API to Payment Intents with 3D Secure 2.0 support in Node.js.',
      labels: ['enhancement', 'payments'],
      reviewers: ['jordan-lee'],
      additions: 189,
      deletions: 67,
      changed_files: 4,
      mergeable: true,
      checks: { total: 4, passed: 4, failed: 0, pending: 0 },
      files: [],
      aiReview: null,
    },
  ],
  'ecommerce-api': [
    {
      number: 234,
      title: 'feat: distributed inventory lock with Redis',
      state: 'open',
      author: { login: 'mike-johnson', avatar: 'MJ' },
      created_at: '2026-08-27T16:00:00Z',
      updated_at: '2026-08-28T18:50:00Z',
      base: 'main',
      head: 'feature/inventory-lock',
      body: '## Summary\\nImplements distributed locking in Express with Redlock to prevent race conditions during flash sales.',
      labels: ['enhancement', 'redis', 'high-priority'],
      reviewers: ['emma-wilson', 'sarah-chen'],
      additions: 312,
      deletions: 45,
      changed_files: 5,
      mergeable: true,
      checks: { total: 6, passed: 5, failed: 1, pending: 0 },
      files: [],
      aiReview: null,
    },
  ],
};

const DEMO_CICD = {
  'auth-service': [
    {
      id: 1001,
      name: 'MERN CI Pipeline',
      status: 'failure',
      conclusion: 'failure',
      head_sha: 'a1b2c3d',
      head_branch: 'feature/mfa-totp',
      event: 'push',
      created_at: '2026-08-28T14:25:00Z',
      updated_at: '2026-08-28T14:38:00Z',
      run_number: 847,
      jobs: [
        { name: 'ESLint & Prettier', status: 'completed', conclusion: 'success', duration: 35 },
        { name: 'Jest Unit Tests', status: 'completed', conclusion: 'success', duration: 110 },
        { name: 'Integration Tests', status: 'completed', conclusion: 'failure', duration: 160,
          logs: `[2026-08-28T14:30:12Z] Running Jest integration test suite...
[2026-08-28T14:30:15Z] ✓ OAuth flow tests (12 passed)
[2026-08-28T14:30:18Z] ✓ JWT validation tests (8 passed)
[2026-08-28T14:30:22Z] ✗ TOTP MFA tests
[2026-08-28T14:30:22Z]   FAIL tests/totp.test.js
[2026-08-28T14:30:22Z]   ● TOTP MFA Flow › should reject expired TOTP tokens
[2026-08-28T14:30:22Z]
[2026-08-28T14:30:22Z]     Error: Expected 401 Unauthorized but received 200 OK
[2026-08-28T14:30:22Z]       at Object.<anonymous> (tests/totp.test.js:45:12)
[2026-08-28T14:30:22Z]
[2026-08-28T14:30:22Z]     The TOTP verification window=1 allows the previous token,
[2026-08-28T14:30:22Z]     which means recently-expired tokens are still accepted.
[2026-08-28T14:30:22Z]
[2026-08-28T14:30:23Z]   Tests: 1 failed, 20 passed, 21 total` },
        { name: 'npm audit Security Scan', status: 'completed', conclusion: 'success', duration: 75 },
        { name: 'Build Docker Container', status: 'skipped', conclusion: 'skipped', duration: 0 },
      ],
    },
  ],
  'payment-gateway': [
    {
      id: 2001,
      name: 'Payment CI/CD',
      status: 'completed',
      conclusion: 'success',
      head_sha: 'pg01a2b',
      head_branch: 'feature/3ds-v2',
      event: 'pull_request',
      created_at: '2026-08-28T09:20:00Z',
      updated_at: '2026-08-28T09:42:00Z',
      run_number: 423,
      jobs: [
        { name: 'ESLint', status: 'completed', conclusion: 'success', duration: 25 },
        { name: 'Jest Tests', status: 'completed', conclusion: 'success', duration: 80 },
        { name: 'PCI Compliance Check', status: 'completed', conclusion: 'success', duration: 120 },
      ],
    },
  ],
  'ecommerce-api': [
    {
      id: 3001,
      name: 'E-commerce CI',
      status: 'completed',
      conclusion: 'success',
      head_sha: 'ec01a2b',
      head_branch: 'main',
      event: 'push',
      created_at: '2026-08-28T18:50:00Z',
      updated_at: '2026-08-28T19:15:00Z',
      run_number: 1205,
      jobs: [
        { name: 'ESLint', status: 'completed', conclusion: 'success', duration: 30 },
        { name: 'Jest Unit Tests', status: 'completed', conclusion: 'success', duration: 110 },
        { name: 'Redis Integration Tests', status: 'completed', conclusion: 'success', duration: 140 },
      ],
    },
  ],
};

const DEMO_WEBHOOK_EVENTS = [
  {
    id: 'evt_001',
    type: 'push',
    repo: 'auth-service',
    timestamp: '2026-08-28T14:22:00Z',
    sender: 'sarah-chen',
    payload: {
      ref: 'refs/heads/feature/mfa-totp',
      commits: [{ id: 'a1b2c3d', message: 'feat: implement TOTP-based MFA enrollment flow in Express', author: 'sarah-chen' }],
    },
  },
  {
    id: 'evt_002',
    type: 'pull_request',
    action: 'opened',
    repo: 'auth-service',
    timestamp: '2026-08-27T10:00:00Z',
    sender: 'sarah-chen',
    payload: {
      action: 'opened',
      number: 147,
      pull_request: { title: 'feat: TOTP-based Multi-Factor Authentication', state: 'open' },
    },
  },
  {
    id: 'evt_003',
    type: 'workflow_run',
    action: 'completed',
    repo: 'auth-service',
    timestamp: '2026-08-28T14:38:00Z',
    sender: 'github-actions',
    payload: {
      action: 'completed',
      workflow_run: { name: 'MERN CI Pipeline', conclusion: 'failure', head_branch: 'feature/mfa-totp' },
    },
  },
];

const DEMO_FILE_TREE = {
  'auth-service': [
    { path: 'src', type: 'dir' },
    { path: 'src/controllers', type: 'dir' },
    { path: 'src/controllers/authController.js', type: 'file', size: 2450 },
    { path: 'src/controllers/totpController.js', type: 'file', size: 1450 },
    { path: 'src/controllers/oauthController.js', type: 'file', size: 1900 },
    { path: 'src/services', type: 'dir' },
    { path: 'src/services/authService.js', type: 'file', size: 3820 },
    { path: 'src/services/jwtService.js', type: 'file', size: 2100 },
    { path: 'src/services/refreshTokenService.js', type: 'file', size: 3200 },
    { path: 'src/services/totpService.js', type: 'file', size: 2650 },
    { path: 'src/services/oauthService.js', type: 'file', size: 2800 },
    { path: 'src/models', type: 'dir' },
    { path: 'src/models/User.js', type: 'file', size: 1800 },
    { path: 'src/models/RefreshToken.js', type: 'file', size: 1200 },
    { path: 'src/middleware', type: 'dir' },
    { path: 'src/middleware/authMiddleware.js', type: 'file', size: 890 },
    { path: 'src/middleware/rateLimitMiddleware.js', type: 'file', size: 1100 },
    { path: 'src/middleware/sessionMiddleware.js', type: 'file', size: 1200 },
    { path: 'src/routes', type: 'dir' },
    { path: 'src/routes/authRoutes.js', type: 'file', size: 1400 },
    { path: 'src/config', type: 'dir' },
    { path: 'src/config/db.js', type: 'file', size: 600 },
    { path: 'src/config/redisSession.js', type: 'file', size: 980 },
    { path: 'src/server.js', type: 'file', size: 1500 },
    { path: 'tests', type: 'dir' },
    { path: 'tests/auth.test.js', type: 'file', size: 3200 },
    { path: 'tests/totp.test.js', type: 'file', size: 3400 },
    { path: 'package.json', type: 'file', size: 1400 },
    { path: 'Dockerfile', type: 'file', size: 850 },
    { path: 'README.md', type: 'file', size: 4500 },
  ],
  'payment-gateway': [
    { path: 'src', type: 'dir' },
    { path: 'src/controllers', type: 'dir' },
    { path: 'src/controllers/paymentController.js', type: 'file', size: 2800 },
    { path: 'src/services', type: 'dir' },
    { path: 'src/services/stripeService.js', type: 'file', size: 3200 },
    { path: 'src/services/webhookHandler.js', type: 'file', size: 2100 },
    { path: 'src/models', type: 'dir' },
    { path: 'src/models/Payment.js', type: 'file', size: 1800 },
    { path: 'src/server.js', type: 'file', size: 1200 },
    { path: 'package.json', type: 'file', size: 1100 },
  ],
  'ecommerce-api': [
    { path: 'src', type: 'dir' },
    { path: 'src/controllers', type: 'dir' },
    { path: 'src/controllers/productController.js', type: 'file', size: 2600 },
    { path: 'src/controllers/orderController.js', type: 'file', size: 3100 },
    { path: 'src/services', type: 'dir' },
    { path: 'src/services/inventoryService.js', type: 'file', size: 2900 },
    { path: 'src/models', type: 'dir' },
    { path: 'src/models/Product.js', type: 'file', size: 1600 },
    { path: 'src/models/Order.js', type: 'file', size: 2100 },
    { path: 'src/server.js', type: 'file', size: 1400 },
    { path: 'package.json', type: 'file', size: 1200 },
  ],
};

const DEMO_FILE_CONTENTS = {
  'auth-service': {
    'src/services/jwtService.js': `import jwt from 'jsonwebtoken';

const ACCESS_TOKEN_SECRET = process.env.JWT_SECRET || 'devsphere-secret-key-2026';
const REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET || 'devsphere-refresh-secret-2026';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id || user.id,
      email: user.email,
      role: user.role || 'developer',
      mfaVerified: !!user.mfaVerified,
    },
    ACCESS_TOKEN_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY, algorithm: 'HS256' }
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id || user.id, tokenVersion: user.tokenVersion || 1 },
    REFRESH_TOKEN_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY, algorithm: 'HS256' }
  );
};

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, ACCESS_TOKEN_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new Error('Access token has expired');
    }
    throw new Error('Invalid access token');
  }
};

export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, REFRESH_TOKEN_SECRET);
  } catch (err) {
    throw new Error('Refresh token invalid or expired');
  }
};`,

    'src/services/refreshTokenService.js': `import RefreshToken from '../models/RefreshToken.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from './jwtService.js';

export const refreshAccessToken = async (oldRefreshToken) => {
  // Verify token signature first
  const decoded = verifyRefreshToken(oldRefreshToken);

  // Atomic token rotation using MongoDB findOneAndUpdate
  // Prevents race conditions where multiple requests use the same token concurrently
  const stored = await RefreshToken.findOneAndUpdate(
    {
      token: oldRefreshToken,
      revoked: false,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: { revoked: true, revokedAt: new Date() },
    },
    { new: false }
  );

  if (!stored) {
    throw new Error('Refresh token already consumed, revoked, or expired');
  }

  // Generate newly rotated token pair
  const newAccessToken = generateAccessToken({ id: stored.userId });
  const newRefreshToken = generateRefreshToken({ id: stored.userId });

  // Store new refresh token in MongoDB
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await RefreshToken.create({
    userId: stored.userId,
    token: newRefreshToken,
    expiresAt,
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const revokeAllUserTokens = async (userId) => {
  return RefreshToken.updateMany(
    { userId, revoked: false },
    { $set: { revoked: true, revokedAt: new Date() } }
  );
};`,

    'src/services/totpService.js': `import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import User from '../models/User.js';

export const generateSecret = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const secret = speakeasy.generateSecret({
    name: \`DevSphere:\${user.email}\`,
    issuer: 'DevSphere Platform',
    length: 20,
  });

  const qrCode = await QRCode.toDataURL(secret.otpauth_url);

  // Store temporary unconfirmed secret in MongoDB
  await User.findByIdAndUpdate(userId, {
    tempMfaSecret: secret.base32,
    mfaEnrolledAt: new Date(),
  });

  // Generate 5 emergency backup codes
  const backupCodes = Array.from({ length: 5 }, () =>
    Math.random().toString(36).substring(2, 8).toUpperCase()
  );

  return {
    secret: secret.base32,
    qrCode,
    backupCodes,
  };
};

export const verifyToken = async (userId, token) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const secret = user.mfaSecret || user.tempMfaSecret;
  if (!secret) return false;

  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token: token.trim(),
    window: 1, // Allows 1 step (30s) drift window
  });
};

export const enableMFA = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.tempMfaSecret) {
    throw new Error('No pending MFA enrollment found');
  }

  user.mfaSecret = user.tempMfaSecret;
  user.tempMfaSecret = undefined;
  user.mfaEnabled = true;
  await user.save();
};`,

    'src/controllers/totpController.js': `import { generateSecret, verifyToken, enableMFA } from '../services/totpService.js';

export const enrollTOTP = async (req, res) => {
  try {
    const { secret, qrCode, backupCodes } = await generateSecret(req.user.id);
    return res.json({ secret, qrCode, backupCodes });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

export const verifyTOTP = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'MFA token is required' });

    const isValid = await verifyToken(req.user.id, token);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid or expired TOTP code' });
    }

    await enableMFA(req.user.id);
    return res.json({ mfaEnabled: true, message: 'MFA successfully enabled' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};`,

    'src/middleware/authMiddleware.js': `import { verifyAccessToken } from '../services/jwtService.js';

export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: err.message || 'Unauthorized' });
  }
};

export const requireRole = (role) => (req, res, next) => {
  if (!req.user || req.user.role !== role) {
    return res.status(403).json({ error: \`Forbidden: Requires \${role} role\` });
  }
  next();
};`,

    'src/middleware/rateLimitMiddleware.js': `// Rate limiting middleware for sensitive auth endpoints
const attempts = new Map();

export const authRateLimiter = (options = { windowMs: 15 * 60 * 1000, max: 10 }) => {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();
    const clientData = attempts.get(ip) || { count: 0, resetAt: now + options.windowMs };

    if (now > clientData.resetAt) {
      clientData.count = 0;
      clientData.resetAt = now + options.windowMs;
    }

    clientData.count++;
    attempts.set(ip, clientData);

    if (clientData.count > options.max) {
      return res.status(429).json({
        error: 'Too many authentication attempts. Please try again in 15 minutes.',
        retryAfter: Math.ceil((clientData.resetAt - now) / 1000),
      });
    }

    next();
  };
};`,

    'src/models/User.js': `import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, enum: ['developer', 'admin', 'auditor'], default: 'developer' },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String, select: false },
    tempMfaSecret: { type: String, select: false },
    tokenVersion: { type: Number, default: 1 },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export default mongoose.model('User', userSchema);`,

    'src/models/RefreshToken.js': `import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  token: { type: String, required: true, index: true },
  revoked: { type: Boolean, default: false, index: true },
  revokedAt: { type: Date },
  expiresAt: { type: Date, required: true, index: { expires: '7d' } },
}, { timestamps: true });

export default mongoose.model('RefreshToken', refreshTokenSchema);`,

    'src/routes/authRoutes.js': `import express from 'express';
import { login, register } from '../controllers/authController.js';
import { enrollTOTP, verifyTOTP } from '../controllers/totpController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

router.post('/login', authRateLimiter({ max: 5, windowMs: 15 * 60 * 1000 }), login);
router.post('/register', register);
router.post('/mfa/enroll', authMiddleware, enrollTOTP);
router.post('/mfa/verify', authMiddleware, authRateLimiter({ max: 6, windowMs: 5 * 60 * 1000 }), verifyTOTP);

export default router;`,

    'src/config/db.js': `import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/devsphere-auth', {
      autoIndex: true,
      maxPoolSize: 20,
    });
    console.log(\`MongoDB Connected: \${conn.connection.host}\`);
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};`,
  },

  'payment-gateway': {
    'src/services/stripeService.js': `import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-11-20',
});

export const createPaymentIntent = async (amount, currency, customerId, options = {}) => {
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // convert to cents
    currency: currency.toLowerCase(),
    customer: customerId,
    payment_method_types: ['card'],
    confirm: options.autoConfirm || false,
    metadata: {
      orderId: options.orderId || 'ord_demo_982',
      source: 'devsphere-payment-gateway',
    },
  });
  return intent;
};

export const capturePayment = async (paymentIntentId) => {
  return stripe.paymentIntents.capture(paymentIntentId);
};

export const refundPayment = async (paymentIntentId, amount) => {
  const refundOptions = { payment_intent: paymentIntentId };
  if (amount) refundOptions.amount = Math.round(amount * 100);
  return stripe.refunds.create(refundOptions);
};`,

    'src/services/webhookHandler.js': `import Stripe from 'stripe';
import Payment from '../models/Payment.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const verifyStripeSignature = (rawBody, signature, endpointSecret) => {
  try {
    return stripe.webhooks.constructEvent(rawBody, signature, endpointSecret);
  } catch (err) {
    throw new Error(\`Stripe Webhook signature verification failed: \${err.message}\`);
  }
};

export const handleStripeEvent = async (event) => {
  switch (event.type) {
    case 'payment_intent.succeeded': {
      const intent = event.data.object;
      await Payment.findOneAndUpdate(
        { stripePaymentIntentId: intent.id },
        { status: 'succeeded', paidAt: new Date() }
      );
      break;
    }
    case 'payment_intent.payment_failed': {
      const intent = event.data.object;
      await Payment.findOneAndUpdate(
        { stripePaymentIntentId: intent.id },
        { status: 'failed', failureReason: intent.last_payment_error?.message }
      );
      break;
    }
  }
};`,

    'src/models/Payment.js': `import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  orderId: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  status: { type: String, enum: ['pending', 'succeeded', 'failed', 'refunded'], default: 'pending' },
  stripePaymentIntentId: { type: String, unique: true, sparse: true },
  customerId: { type: String },
  failureReason: { type: String },
  paidAt: { type: Date },
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);`,
  },

  'ecommerce-api': {
    'src/services/inventoryService.js': `import Redlock from 'redlock';
import { redisClient } from '../config/redis.js';
import Product from '../models/Product.js';

const redlock = new Redlock([redisClient], {
  driftFactor: 0.01,
  retryCount: 3,
  retryDelay: 200,
  retryJitter: 50,
});

export const reserveStock = async (productId, quantity) => {
  const lockKey = \`locks:product:\${productId}\`;
  const lock = await redlock.acquire([lockKey], 3000);

  try {
    const product = await Product.findById(productId);
    if (!product) throw new Error('Product not found');
    if (product.stock < quantity) {
      throw new Error(\`Insufficient stock: requested \${quantity}, available \${product.stock}\`);
    }

    product.stock -= quantity;
    await product.save();
    return { success: true, remainingStock: product.stock };
  } finally {
    await lock.release();
  }
};

export const releaseStock = async (productId, quantity) => {
  return Product.findByIdAndUpdate(productId, { $inc: { stock: quantity } });
};`,

    'src/models/Product.js': `import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  sku: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0, min: 0 },
  category: { type: String, index: true },
  tags: [String],
}, { timestamps: true });

export default mongoose.model('Product', productSchema);`,
  },
};

export {
  DEMO_REPOS,
  DEMO_COMMITS,
  DEMO_PULL_REQUESTS,
  DEMO_CICD,
  DEMO_WEBHOOK_EVENTS,
  DEMO_FILE_TREE,
  DEMO_FILE_CONTENTS,
};

