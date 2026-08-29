// DevSphere Mock Data — Realistic demo repositories, commits, PRs, CI/CD, and webhooks

const DEMO_REPOS = [
  {
    id: 1,
    name: 'auth-service',
    full_name: 'devsphere-org/auth-service',
    description: 'Enterprise authentication & authorization microservice with JWT, OAuth 2.0, RBAC, and multi-factor support.',
    language: 'TypeScript',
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
    topics: ['authentication', 'jwt', 'oauth2', 'rbac', 'microservice', 'security'],
    languages: { TypeScript: 68, JavaScript: 12, Python: 8, Shell: 5, Dockerfile: 4, YAML: 3 },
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
    description: 'PCI-compliant payment processing gateway supporting Stripe, PayPal, and crypto payments with real-time fraud detection.',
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
    topics: ['payments', 'stripe', 'pci-dss', 'fraud-detection', 'fintech'],
    languages: { JavaScript: 55, TypeScript: 25, Python: 10, Go: 5, YAML: 3, Dockerfile: 2 },
    branches: ['main', 'develop', 'feature/crypto-payments', 'feature/3ds-v2', 'bugfix/refund-race-condition'],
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
    name: 'cloud-orchestrator',
    full_name: 'devsphere-org/cloud-orchestrator',
    description: 'Kubernetes-native cloud infrastructure orchestrator with auto-scaling, service mesh, and multi-cloud deployment pipelines.',
    language: 'Go',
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
    topics: ['kubernetes', 'cloud', 'orchestration', 'infrastructure', 'devops', 'multi-cloud'],
    languages: { Go: 62, Python: 15, Shell: 10, HCL: 6, YAML: 5, Dockerfile: 2 },
    branches: ['main', 'develop', 'feature/multi-region-failover', 'feature/gpu-scheduling', 'release/v3.0.0-beta'],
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
        { filename: 'src/auth/mfa/totp.controller.ts', status: 'added', additions: 128, deletions: 0, patch: '+import { TOTPService } from \'./totp.service\';\n+import { MFAGuard } from \'../guards/mfa.guard\';\n+\n+@Controller(\'auth/mfa/totp\')\n+export class TOTPController {\n+  constructor(private readonly totpService: TOTPService) {}\n+\n+  @Post(\'enroll\')\n+  async enrollTOTP(@CurrentUser() user: User) {\n+    const secret = await this.totpService.generateSecret(user.id);\n+    const qrCode = await this.totpService.generateQRCode(secret);\n+    return { secret: secret.base32, qrCode };\n+  }\n+\n+  @Post(\'verify\')\n+  async verifyTOTP(@Body() dto: VerifyTOTPDto) {\n+    const isValid = await this.totpService.verify(dto.userId, dto.token);\n+    if (!isValid) throw new UnauthorizedException(\'Invalid TOTP token\');\n+    await this.totpService.enableMFA(dto.userId);\n+    return { mfaEnabled: true };\n+  }\n+}' },
        { filename: 'src/auth/mfa/totp.service.ts', status: 'added', additions: 95, deletions: 0, patch: '+import * as speakeasy from \'speakeasy\';\n+import * as QRCode from \'qrcode\';\n+\n+@Injectable()\n+export class TOTPService {\n+  async generateSecret(userId: string) {\n+    return speakeasy.generateSecret({\n+      name: `DevSphere:${userId}`,\n+      issuer: \'DevSphere\'\n+    });\n+  }\n+\n+  async verify(userId: string, token: string): Promise<boolean> {\n+    const secret = await this.getStoredSecret(userId);\n+    return speakeasy.totp.verify({\n+      secret: secret.base32,\n+      encoding: \'base32\',\n+      token,\n+      window: 1\n+    });\n+  }\n+}' },
        { filename: 'src/auth/auth.module.ts', status: 'modified', additions: 8, deletions: 2, patch: ' import { JWTModule } from \'./jwt/jwt.module\';\n+import { TOTPController } from \'./mfa/totp.controller\';\n+import { TOTPService } from \'./mfa/totp.service\';\n \n @Module({\n   imports: [JWTModule, PassportModule],\n-  controllers: [AuthController],\n-  providers: [AuthService],\n+  controllers: [AuthController, TOTPController],\n+  providers: [AuthService, TOTPService],\n })' },
        { filename: 'tests/mfa/totp.spec.ts', status: 'added', additions: 111, deletions: 0, patch: '+describe(\'TOTP MFA\', () => {\n+  it(\'should generate a valid TOTP secret\', async () => {\n+    const secret = await totpService.generateSecret(\'user-123\');\n+    expect(secret.base32).toBeDefined();\n+    expect(secret.base32.length).toBeGreaterThan(10);\n+  });\n+\n+  it(\'should verify a valid TOTP token\', async () => {\n+    const result = await totpService.verify(\'user-123\', validToken);\n+    expect(result).toBe(true);\n+  });\n+});' },
      ],
    },
    {
      sha: 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1',
      message: 'fix: resolve JWT refresh token race condition under high concurrency',
      author: { login: 'alex-kumar', avatar: 'AK', date: '2026-08-28T11:05:00Z' },
      stats: { additions: 87, deletions: 34, total: 121 },
      files: [
        { filename: 'src/auth/jwt/refresh-token.service.ts', status: 'modified', additions: 52, deletions: 23, patch: ' async refreshToken(refreshToken: string): Promise<TokenPair> {\n-    const decoded = this.jwtService.verify(refreshToken);\n-    const stored = await this.tokenRepo.findOne({ token: refreshToken });\n-    if (!stored) throw new UnauthorizedException();\n+    // Atomic refresh: lock row to prevent race condition\n+    const stored = await this.tokenRepo\n+      .createQueryBuilder(\'token\')\n+      .setLock(\'pessimistic_write\')\n+      .where(\'token.token = :token\', { token: refreshToken })\n+      .andWhere(\'token.revoked = false\')\n+      .getOne();\n+\n+    if (!stored || stored.expiresAt < new Date()) {\n+      throw new UnauthorizedException(\'Token expired or revoked\');\n+    }\n+\n+    // Revoke old token atomically\n+    await this.tokenRepo.update(stored.id, { revoked: true });\n \n-    const newTokens = await this.generateTokenPair(decoded.sub);\n-    await this.tokenRepo.delete({ token: refreshToken });\n+    const newTokens = await this.generateTokenPair(stored.userId);\n     return newTokens;\n }' },
        { filename: 'src/auth/jwt/jwt.module.ts', status: 'modified', additions: 5, deletions: 2, patch: ' @Module({\n   providers: [\n     JwtService,\n-    RefreshTokenService,\n+    {\n+      provide: RefreshTokenService,\n+      useFactory: (repo, jwt) => new RefreshTokenService(repo, jwt, { lockTimeout: 5000 }),\n+      inject: [TokenRepository, JwtService],\n+    },\n   ],\n })' },
      ],
    },
    {
      sha: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2',
      message: 'feat: add OAuth 2.0 PKCE callback handler for mobile clients',
      author: { login: 'emma-wilson', avatar: 'EW', date: '2026-08-27T16:30:00Z' },
      stats: { additions: 156, deletions: 12, total: 168 },
      files: [
        { filename: 'src/auth/oauth/pkce-callback.controller.ts', status: 'added', additions: 89, deletions: 0, patch: '+@Controller(\'auth/oauth\')\n+export class PKCECallbackController {\n+  @Get(\'callback\')\n+  async handleCallback(\n+    @Query(\'code\') code: string,\n+    @Query(\'state\') state: string,\n+    @Session() session: SessionData\n+  ) {\n+    const codeVerifier = session.codeVerifier;\n+    if (!codeVerifier) throw new BadRequestException(\'Missing PKCE verifier\');\n+\n+    const tokens = await this.oauthService.exchangeCode(code, codeVerifier);\n+    return { accessToken: tokens.access, refreshToken: tokens.refresh };\n+  }\n+}' },
        { filename: 'src/auth/oauth/oauth.service.ts', status: 'modified', additions: 45, deletions: 8, patch: ' async exchangeCode(code: string, codeVerifier?: string) {\n-    const params = { code, redirect_uri: this.redirectUri };\n+    const params: Record<string, string> = {\n+      code,\n+      redirect_uri: this.redirectUri,\n+      grant_type: \'authorization_code\',\n+    };\n+\n+    // PKCE flow for public clients (mobile/SPA)\n+    if (codeVerifier) {\n+      params.code_verifier = codeVerifier;\n+    } else {\n+      params.client_secret = this.clientSecret;\n+    }\n+\n     const response = await this.httpService.post(this.tokenEndpoint, params);\n     return this.createTokenPair(response.data);\n }' },
        { filename: 'src/auth/session/session.config.ts', status: 'modified', additions: 22, deletions: 4, patch: ' export const sessionConfig = {\n   secret: process.env.SESSION_SECRET,\n-  resave: false,\n-  saveUninitialized: false,\n+  resave: true,\n+  saveUninitialized: true,\n+  cookie: {\n+    secure: process.env.NODE_ENV === \'production\',\n+    httpOnly: true,\n+    sameSite: \'lax\' as const,\n+    maxAge: 10 * 60 * 1000, // 10 minutes for PKCE flow\n+  },\n };' },
      ],
    },
    {
      sha: 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3',
      message: 'refactor: migrate session store from in-memory to Redis cluster',
      author: { login: 'sarah-chen', avatar: 'SC', date: '2026-08-27T10:15:00Z' },
      stats: { additions: 78, deletions: 45, total: 123 },
      files: [
        { filename: 'src/auth/session/redis-session.store.ts', status: 'added', additions: 56, deletions: 0, patch: '+import RedisStore from \'connect-redis\';\n+import { createClient } from \'redis\';\n+\n+export async function createRedisSessionStore() {\n+  const client = createClient({\n+    url: process.env.REDIS_URL || \'redis://localhost:6379\',\n+    socket: { reconnectStrategy: (retries) => Math.min(retries * 100, 5000) },\n+  });\n+\n+  await client.connect();\n+  return new RedisStore({ client, prefix: \'devsphere:sess:\' });\n+}' },
      ],
    },
    {
      sha: 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4',
      message: 'fix: patch session expiration bypass vulnerability (CVE-2026-4821)',
      author: { login: 'mike-johnson', avatar: 'MJ', date: '2026-08-26T22:00:00Z' },
      stats: { additions: 34, deletions: 8, total: 42 },
      files: [
        { filename: 'src/auth/guards/session.guard.ts', status: 'modified', additions: 24, deletions: 6, patch: ' canActivate(context: ExecutionContext): boolean {\n   const request = context.switchToHttp().getRequest();\n-  if (request.session?.userId) return true;\n+  if (!request.session?.userId) return false;\n+\n+  // Validate session hasn\'t been tampered with\n+  const sessionAge = Date.now() - request.session.createdAt;\n+  if (sessionAge > this.maxSessionAge) {\n+    request.session.destroy();\n+    throw new UnauthorizedException(\'Session expired\');\n+  }\n+\n+  // Verify session fingerprint matches\n+  const fingerprint = this.createFingerprint(request);\n+  if (request.session.fingerprint !== fingerprint) {\n+    this.logger.warn(`Session fingerprint mismatch for user ${request.session.userId}`);\n+    request.session.destroy();\n+    throw new UnauthorizedException(\'Invalid session\');\n+  }\n+\n+  return true;\n }' },
      ],
    },
    {
      sha: 'f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5',
      message: 'chore: update dependencies and fix ESLint warnings',
      author: { login: 'dev-bot', avatar: 'DB', date: '2026-08-26T18:00:00Z' },
      stats: { additions: 230, deletions: 215, total: 445 },
      files: [
        { filename: 'package.json', status: 'modified', additions: 15, deletions: 15, patch: '-    "jsonwebtoken": "^9.0.0",\n+    "jsonwebtoken": "^9.0.2",\n-    "passport": "^0.6.0",\n+    "passport": "^0.7.0",\n-    "speakeasy": "^2.0.0",\n+    "speakeasy": "^2.1.0",' },
        { filename: 'package-lock.json', status: 'modified', additions: 215, deletions: 200, patch: '  (lockfile changes)' },
      ],
    },
    {
      sha: 'a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6',
      message: 'feat: add rate limiting to authentication endpoints',
      author: { login: 'alex-kumar', avatar: 'AK', date: '2026-08-26T14:30:00Z' },
      stats: { additions: 67, deletions: 5, total: 72 },
      files: [
        { filename: 'src/auth/guards/rate-limit.guard.ts', status: 'added', additions: 45, deletions: 0, patch: '+@Injectable()\n+export class RateLimitGuard implements CanActivate {\n+  private readonly limiter = new RateLimiterRedis({\n+    storeClient: redisClient,\n+    keyPrefix: \'auth_rate_limit\',\n+    points: 10,     // requests\n+    duration: 60,   // per minute\n+    blockDuration: 300, // block for 5 min\n+  });\n+\n+  async canActivate(context: ExecutionContext): Promise<boolean> {\n+    const request = context.switchToHttp().getRequest();\n+    const key = request.ip;\n+    try {\n+      await this.limiter.consume(key);\n+      return true;\n+    } catch {\n+      throw new TooManyRequestsException();\n+    }\n+  }\n+}' },
      ],
    },
    {
      sha: 'b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7',
      message: 'docs: update API documentation for MFA endpoints',
      author: { login: 'emma-wilson', avatar: 'EW', date: '2026-08-25T11:00:00Z' },
      stats: { additions: 89, deletions: 12, total: 101 },
      files: [
        { filename: 'docs/api/mfa.md', status: 'modified', additions: 89, deletions: 12, patch: '+## MFA Endpoints\n+\n+### POST /auth/mfa/totp/enroll\n+Enrolls a new TOTP device for the authenticated user.\n+\n+### POST /auth/mfa/totp/verify\n+Verifies a TOTP token during authentication.' },
      ],
    },
    {
      sha: 'c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
      message: 'test: add integration tests for OAuth PKCE flow',
      author: { login: 'sarah-chen', avatar: 'SC', date: '2026-08-25T09:00:00Z' },
      stats: { additions: 134, deletions: 0, total: 134 },
      files: [
        { filename: 'tests/integration/oauth-pkce.spec.ts', status: 'added', additions: 134, deletions: 0, patch: '+describe(\'OAuth PKCE Flow\', () => {\n+  it(\'should complete authorization code exchange with PKCE\', async () => {\n+    const codeVerifier = generateCodeVerifier();\n+    const codeChallenge = generateCodeChallenge(codeVerifier);\n+    // ... test implementation\n+  });\n+});' },
      ],
    },
    {
      sha: 'd0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9',
      message: 'perf: optimize token validation with LRU cache',
      author: { login: 'mike-johnson', avatar: 'MJ', date: '2026-08-24T16:00:00Z' },
      stats: { additions: 45, deletions: 12, total: 57 },
      files: [
        { filename: 'src/auth/jwt/token-cache.service.ts', status: 'added', additions: 38, deletions: 0, patch: '+import LRUCache from \'lru-cache\';\n+\n+@Injectable()\n+export class TokenCacheService {\n+  private cache = new LRUCache<string, DecodedToken>({\n+    max: 10000,\n+    ttl: 5 * 60 * 1000, // 5 minutes\n+  });\n+\n+  get(token: string): DecodedToken | undefined {\n+    return this.cache.get(token);\n+  }\n+\n+  set(token: string, decoded: DecodedToken): void {\n+    this.cache.set(token, decoded);\n+  }\n+}' },
      ],
    },
    {
      sha: 'e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0',
      message: 'ci: add security scanning to CI pipeline',
      author: { login: 'alex-kumar', avatar: 'AK', date: '2026-08-24T10:00:00Z' },
      stats: { additions: 42, deletions: 3, total: 45 },
      files: [
        { filename: '.github/workflows/security.yml', status: 'added', additions: 42, deletions: 0, patch: '+name: Security Scan\n+on: [push, pull_request]\n+jobs:\n+  security:\n+    runs-on: ubuntu-latest\n+    steps:\n+      - uses: actions/checkout@v4\n+      - name: Run Snyk\n+        uses: snyk/actions/node@master' },
      ],
    },
    {
      sha: 'f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1',
      message: 'feat: implement passkey WebAuthn registration',
      author: { login: 'sarah-chen', avatar: 'SC', date: '2026-08-23T15:00:00Z' },
      stats: { additions: 210, deletions: 5, total: 215 },
      files: [
        { filename: 'src/auth/passkey/webauthn.controller.ts', status: 'added', additions: 120, deletions: 0, patch: '+@Controller(\'auth/passkey\')\n+export class WebAuthnController {\n+  @Post(\'register/options\')\n+  async getRegistrationOptions(@CurrentUser() user: User) {\n+    return this.webAuthnService.generateRegistrationOptions(user);\n+  }\n+\n+  @Post(\'register/verify\')\n+  async verifyRegistration(@Body() credential: RegistrationCredential) {\n+    return this.webAuthnService.verifyRegistration(credential);\n+  }\n+}' },
        { filename: 'src/auth/passkey/webauthn.service.ts', status: 'added', additions: 90, deletions: 0, patch: '+import { generateRegistrationOptions, verifyRegistrationResponse } from \'@simplewebauthn/server\';\n+\n+@Injectable()\n+export class WebAuthnService {\n+  async generateRegistrationOptions(user: User) {\n+    return generateRegistrationOptions({\n+      rpName: \'DevSphere\',\n+      rpID: this.rpId,\n+      userID: user.id,\n+      userName: user.email,\n+      attestationType: \'none\',\n+    });\n+  }\n+}' },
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
        { filename: 'src/providers/stripe/payment-intent.service.js', status: 'modified', additions: 105, deletions: 42, patch: '-async createPayment(amount, currency, customerId) {\n-  return stripe.charges.create({ amount, currency, customer: customerId });\n-}\n+async createPayment(amount, currency, customerId, options = {}) {\n+  const intent = await stripe.paymentIntents.create({\n+    amount,\n+    currency,\n+    customer: customerId,\n+    payment_method_types: [\'card\'],\n+    confirm: options.autoConfirm || false,\n+    // Enable 3D Secure when required\n+    payment_method_options: {\n+      card: {\n+        request_three_d_secure: options.require3DS ? \'any\' : \'automatic\',\n+      },\n+    },\n+    metadata: {\n+      orderId: options.orderId,\n+      source: \'devsphere-gateway\',\n+    },\n+  });\n+\n+  return {\n+    intentId: intent.id,\n+    clientSecret: intent.client_secret,\n+    status: intent.status,\n+    requires3DS: intent.status === \'requires_action\',\n+  };\n+}' },
      ],
    },
    {
      sha: 'pg02b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0',
      message: 'fix: handle refund race condition in concurrent webhook processing',
      author: { login: 'jordan-lee', avatar: 'JL', date: '2026-08-27T14:30:00Z' },
      stats: { additions: 56, deletions: 18, total: 74 },
      files: [
        { filename: 'src/refund/refund.processor.js', status: 'modified', additions: 38, deletions: 12, patch: ' async processRefund(paymentId, amount) {\n-  const payment = await this.db.findPayment(paymentId);\n-  if (payment.refunded) throw new Error(\'Already refunded\');\n+  // Use optimistic locking to prevent double-refund\n+  const result = await this.db.query(\n+    `UPDATE payments SET refund_status = \'processing\', version = version + 1\n+     WHERE id = $1 AND refund_status = \'none\' AND version = $2\n+     RETURNING *`,\n+    [paymentId, expectedVersion]\n+  );\n+\n+  if (result.rowCount === 0) {\n+    throw new ConflictError(\'Refund already in progress or completed\');\n+  }' },
      ],
    },
    {
      sha: 'pg03c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1',
      message: 'feat: add real-time fraud detection ML scoring pipeline',
      author: { login: 'priya-patel', avatar: 'PP', date: '2026-08-26T11:00:00Z' },
      stats: { additions: 234, deletions: 8, total: 242 },
      files: [
        { filename: 'src/fraud/fraud-scorer.js', status: 'added', additions: 145, deletions: 0, patch: '+class FraudScorer {\n+  async scoreTransaction(transaction) {\n+    const features = this.extractFeatures(transaction);\n+    const score = await this.mlModel.predict(features);\n+    return {\n+      score,\n+      risk: score > 0.8 ? \'high\' : score > 0.5 ? \'medium\' : \'low\',\n+      factors: this.explainScore(features, score),\n+    };\n+  }\n+}' },
        { filename: 'src/fraud/rules-engine.js', status: 'added', additions: 89, deletions: 0, patch: '+const FRAUD_RULES = [\n+  { name: \'velocity\', check: (tx) => tx.countLast24h > 10, weight: 0.3 },\n+  { name: \'geo_anomaly\', check: (tx) => tx.distanceFromUsual > 500, weight: 0.25 },\n+  { name: \'amount_spike\', check: (tx) => tx.amount > tx.avgAmount * 5, weight: 0.2 },\n+];' },
      ],
    },
    {
      sha: 'pg04d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2',
      message: 'feat: cryptocurrency payment support via Coinbase Commerce',
      author: { login: 'alex-kumar', avatar: 'AK', date: '2026-08-25T16:45:00Z' },
      stats: { additions: 178, deletions: 0, total: 178 },
      files: [
        { filename: 'src/providers/crypto/coinbase.service.js', status: 'added', additions: 112, deletions: 0, patch: '+const { Client } = require(\'coinbase-commerce-node\');\n+\n+class CoinbasePaymentService {\n+  async createCharge(amount, currency, metadata) {\n+    const charge = await this.client.charges.create({\n+      name: metadata.productName,\n+      description: metadata.description,\n+      pricing_type: \'fixed_price\',\n+      local_price: { amount: String(amount / 100), currency },\n+      metadata,\n+    });\n+    return { chargeId: charge.id, hostedUrl: charge.hosted_url };\n+  }\n+}' },
      ],
    },
  ],
  'cloud-orchestrator': [
    {
      sha: 'co01a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9',
      message: 'feat: implement multi-region failover controller with health probes',
      author: { login: 'mike-johnson', avatar: 'MJ', date: '2026-08-28T18:45:00Z' },
      stats: { additions: 312, deletions: 45, total: 357 },
      files: [
        { filename: 'pkg/failover/controller.go', status: 'added', additions: 180, deletions: 0, patch: '+package failover\n+\n+type FailoverController struct {\n+\tregions    []Region\n+\tprimary    string\n+\thealthCh   chan HealthEvent\n+\tfailoverMu sync.RWMutex\n+}\n+\n+func (fc *FailoverController) MonitorHealth(ctx context.Context) {\n+\tfor {\n+\t\tselect {\n+\t\tcase event := <-fc.healthCh:\n+\t\t\tif event.Status == Unhealthy && event.Region == fc.primary {\n+\t\t\t\tfc.initiateFailover(ctx)\n+\t\t\t}\n+\t\tcase <-ctx.Done():\n+\t\t\treturn\n+\t\t}\n+\t}\n+}' },
        { filename: 'pkg/failover/health_probe.go', status: 'added', additions: 95, deletions: 0, patch: '+func (hp *HealthProbe) Check(ctx context.Context, region Region) HealthStatus {\n+\tresults := make(chan ProbeResult, len(hp.checks))\n+\tfor _, check := range hp.checks {\n+\t\tgo func(c Check) {\n+\t\t\tresults <- c.Execute(ctx, region)\n+\t\t}(check)\n+\t}\n+\treturn hp.aggregate(results)\n+}' },
      ],
    },
    {
      sha: 'co02b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0',
      message: 'feat: GPU-aware pod scheduling with NVIDIA device plugin support',
      author: { login: 'emma-wilson', avatar: 'EW', date: '2026-08-27T20:30:00Z' },
      stats: { additions: 267, deletions: 23, total: 290 },
      files: [
        { filename: 'pkg/scheduler/gpu_scheduler.go', status: 'added', additions: 156, deletions: 0, patch: '+type GPUScheduler struct {\n+\tnodePool     NodePool\n+\tdevicePlugin *NVIDIAPlugin\n+}\n+\n+func (gs *GPUScheduler) Schedule(pod *v1.Pod) (*v1.Node, error) {\n+\trequested := gs.getGPURequest(pod)\n+\tnodes := gs.nodePool.ListGPUNodes()\n+\t\n+\t// Score nodes by GPU availability, memory, and topology\n+\tscored := gs.scoreNodes(nodes, requested)\n+\tsort.Slice(scored, func(i, j int) bool {\n+\t\treturn scored[i].Score > scored[j].Score\n+\t})\n+\n+\tif len(scored) == 0 {\n+\t\treturn nil, ErrNoGPUNodesAvailable\n+\t}\n+\treturn scored[0].Node, nil\n+}' },
      ],
    },
    {
      sha: 'co03c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1',
      message: 'fix: service mesh sidecar injection causing memory leak in long-running pods',
      author: { login: 'mike-johnson', avatar: 'MJ', date: '2026-08-26T15:00:00Z' },
      stats: { additions: 43, deletions: 28, total: 71 },
      files: [
        { filename: 'pkg/mesh/sidecar/injector.go', status: 'modified', additions: 35, deletions: 22, patch: ' func (i *SidecarInjector) InjectProxy(pod *v1.Pod) {\n-\tcontainer := i.buildProxyContainer()\n+\tcontainer := i.buildProxyContainer(pod.Annotations)\n+\t// Set resource limits to prevent unbounded memory growth\n+\tcontainer.Resources = v1.ResourceRequirements{\n+\t\tLimits: v1.ResourceList{\n+\t\t\tv1.ResourceMemory: resource.MustParse("128Mi"),\n+\t\t\tv1.ResourceCPU:    resource.MustParse("100m"),\n+\t\t},\n+\t}\n \tpod.Spec.Containers = append(pod.Spec.Containers, container)\n }' },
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
      body: '## Summary\\nImplements TOTP-based MFA enrollment and verification flow.\\n\\n## Changes\\n- New TOTP controller and service\\n- QR code generation for authenticator apps\\n- Integration with existing auth guards\\n- Unit and integration tests\\n\\n## Testing\\n- [x] Unit tests\\n- [x] Integration tests\\n- [ ] E2E tests',
      labels: ['enhancement', 'security', 'needs-review'],
      reviewers: ['alex-kumar', 'mike-johnson'],
      additions: 560,
      deletions: 45,
      changed_files: 8,
      mergeable: true,
      checks: { total: 5, passed: 4, failed: 1, pending: 0 },
      files: [
        { filename: 'src/auth/mfa/totp.controller.ts', status: 'added', additions: 128, deletions: 0, patch: '+import { Controller, Post, Body, UseGuards } from \'@nestjs/common\';\n+import { TOTPService } from \'./totp.service\';\n+import { AuthGuard } from \'../guards/auth.guard\';\n+import { CurrentUser } from \'../decorators/current-user.decorator\';\n+\n+@Controller(\'auth/mfa/totp\')\n+@UseGuards(AuthGuard)\n+export class TOTPController {\n+  constructor(private readonly totpService: TOTPService) {}\n+\n+  @Post(\'enroll\')\n+  async enrollTOTP(@CurrentUser() user: User) {\n+    const secret = await this.totpService.generateSecret(user.id);\n+    const qrCode = await this.totpService.generateQRCode(secret);\n+    return {\n+      secret: secret.base32,\n+      qrCode,\n+      backupCodes: await this.totpService.generateBackupCodes(user.id),\n+    };\n+  }\n+\n+  @Post(\'verify\')\n+  async verifyTOTP(\n+    @CurrentUser() user: User,\n+    @Body() dto: VerifyTOTPDto,\n+  ) {\n+    const isValid = await this.totpService.verify(user.id, dto.token);\n+    if (!isValid) {\n+      throw new UnauthorizedException(\'Invalid TOTP token\');\n+    }\n+    await this.totpService.enableMFA(user.id);\n+    return { mfaEnabled: true, enrolledAt: new Date().toISOString() };\n+  }\n+\n+  @Post(\'disable\')\n+  async disableTOTP(\n+    @CurrentUser() user: User,\n+    @Body() dto: DisableMFADto,\n+  ) {\n+    await this.totpService.verifyPassword(user.id, dto.password);\n+    await this.totpService.disableMFA(user.id);\n+    return { mfaEnabled: false };\n+  }\n+}' },
        { filename: 'src/auth/mfa/totp.service.ts', status: 'added', additions: 156, deletions: 0, patch: '+import { Injectable } from \'@nestjs/common\';\n+import * as speakeasy from \'speakeasy\';\n+import * as QRCode from \'qrcode\';\n+import { InjectRepository } from \'@nestjs/typeorm\';\n+\n+@Injectable()\n+export class TOTPService {\n+  constructor(\n+    @InjectRepository(MFASecret)\n+    private readonly mfaRepo: Repository<MFASecret>,\n+  ) {}\n+\n+  async generateSecret(userId: string): Promise<speakeasy.GeneratedSecret> {\n+    const secret = speakeasy.generateSecret({\n+      name: `DevSphere:${userId}`,\n+      issuer: \'DevSphere Platform\',\n+      length: 32,\n+    });\n+\n+    await this.mfaRepo.save({\n+      userId,\n+      secret: this.encrypt(secret.base32),\n+      enabled: false,\n+    });\n+\n+    return secret;\n+  }\n+\n+  async verify(userId: string, token: string): Promise<boolean> {\n+    const stored = await this.mfaRepo.findOneBy({ userId });\n+    if (!stored) return false;\n+\n+    const decryptedSecret = this.decrypt(stored.secret);\n+    return speakeasy.totp.verify({\n+      secret: decryptedSecret,\n+      encoding: \'base32\',\n+      token,\n+      window: 1,\n+    });\n+  }\n+\n+  async generateBackupCodes(userId: string): Promise<string[]> {\n+    const codes = Array.from({ length: 10 }, () =>\n+      crypto.randomBytes(4).toString(\'hex\').toUpperCase()\n+    );\n+    // Store hashed backup codes\n+    await this.storeBackupCodes(userId, codes);\n+    return codes;\n+  }\n+}' },
        { filename: 'src/auth/auth.module.ts', status: 'modified', additions: 12, deletions: 4, patch: ' import { Module } from \'@nestjs/common\';\n import { JWTModule } from \'./jwt/jwt.module\';\n+import { TOTPController } from \'./mfa/totp.controller\';\n+import { TOTPService } from \'./mfa/totp.service\';\n+import { MFASecret } from \'./mfa/mfa-secret.entity\';\n+import { TypeOrmModule } from \'@nestjs/typeorm\';\n \n @Module({\n-  imports: [JWTModule, PassportModule],\n-  controllers: [AuthController],\n-  providers: [AuthService],\n+  imports: [\n+    JWTModule,\n+    PassportModule,\n+    TypeOrmModule.forFeature([MFASecret]),\n+  ],\n+  controllers: [AuthController, TOTPController],\n+  providers: [AuthService, TOTPService],\n })' },
        { filename: 'src/auth/mfa/mfa-secret.entity.ts', status: 'added', additions: 32, deletions: 0, patch: '+import { Entity, Column, PrimaryGeneratedColumn } from \'typeorm\';\n+\n+@Entity()\n+export class MFASecret {\n+  @PrimaryGeneratedColumn(\'uuid\')\n+  id: string;\n+\n+  @Column()\n+  userId: string;\n+\n+  @Column({ type: \'text\' })\n+  secret: string; // encrypted\n+\n+  @Column({ default: false })\n+  enabled: boolean;\n+\n+  @Column({ type: \'jsonb\', nullable: true })\n+  backupCodes: string[]; // hashed\n+}' },
      ],
      aiReview: {
        summary: 'This PR implements TOTP-based MFA with good security practices. The secret encryption and backup code generation look solid. However, there are a few concerns around error handling and the backup code storage approach.',
        comments: [
          { file: 'src/auth/mfa/totp.controller.ts', line: 18, severity: 'warning', body: '⚠️ **Missing rate limiting**: The verify endpoint should have rate limiting to prevent brute-force attacks on TOTP tokens. Consider adding a `@RateLimit()` decorator with max 5 attempts per minute.' },
          { file: 'src/auth/mfa/totp.service.ts', line: 15, severity: 'info', body: '💡 **Consider secret rotation**: The secret generation uses a fixed length of 32. Consider implementing secret rotation every 90 days for enhanced security compliance.' },
          { file: 'src/auth/mfa/totp.service.ts', line: 35, severity: 'error', body: '🔴 **Security concern**: `window: 1` allows the previous and next TOTP tokens. While this improves usability, it doubles the attack window. Document this trade-off and consider making it configurable.' },
          { file: 'src/auth/mfa/mfa-secret.entity.ts', line: 17, severity: 'warning', body: '⚠️ **Backup codes in JSONB**: Storing hashed backup codes as JSONB is functional but consider a separate table for better query performance and audit logging of backup code usage.' },
          { file: 'src/auth/auth.module.ts', line: 8, severity: 'info', body: '💡 **Module organization**: Consider creating a dedicated `MFAModule` instead of adding MFA providers directly to `AuthModule`. This improves separation of concerns and makes MFA easier to toggle.' },
        ],
        score: { security: 7, performance: 8, maintainability: 7, testCoverage: 6 },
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
      body: '## Problem\\nUnder high concurrency, multiple requests could use the same refresh token simultaneously, leading to token duplication.\\n\\n## Solution\\nImplemented pessimistic row-level locking during token refresh to ensure atomicity.',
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
    {
      number: 142,
      title: 'feat: WebAuthn passkey registration & authentication',
      state: 'open',
      author: { login: 'sarah-chen', avatar: 'SC' },
      created_at: '2026-08-23T12:00:00Z',
      updated_at: '2026-08-25T18:00:00Z',
      base: 'main',
      head: 'feature/passkey-support',
      body: '## Summary\\nAdds WebAuthn/FIDO2 passkey support for passwordless authentication.',
      labels: ['enhancement', 'security'],
      reviewers: ['emma-wilson', 'mike-johnson'],
      additions: 420,
      deletions: 15,
      changed_files: 6,
      mergeable: true,
      checks: { total: 5, passed: 3, failed: 0, pending: 2 },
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
      body: '## Summary\\nMigrate from legacy Charges API to Payment Intents with 3D Secure 2.0 support.',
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
  'cloud-orchestrator': [
    {
      number: 234,
      title: 'feat: multi-region failover with automated health probes',
      state: 'open',
      author: { login: 'mike-johnson', avatar: 'MJ' },
      created_at: '2026-08-27T16:00:00Z',
      updated_at: '2026-08-28T18:50:00Z',
      base: 'main',
      head: 'feature/multi-region-failover',
      body: '## Summary\\nImplements automated failover controller with configurable health probes for multi-region deployments.',
      labels: ['enhancement', 'infrastructure', 'high-priority'],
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
      name: 'CI Pipeline',
      status: 'failure',
      conclusion: 'failure',
      head_sha: 'a1b2c3d',
      head_branch: 'feature/mfa-totp',
      event: 'push',
      created_at: '2026-08-28T14:25:00Z',
      updated_at: '2026-08-28T14:38:00Z',
      run_number: 847,
      jobs: [
        { name: 'Lint & Format', status: 'completed', conclusion: 'success', duration: 45, started_at: '2026-08-28T14:25:30Z', completed_at: '2026-08-28T14:26:15Z' },
        { name: 'Unit Tests', status: 'completed', conclusion: 'success', duration: 120, started_at: '2026-08-28T14:26:20Z', completed_at: '2026-08-28T14:28:20Z' },
        { name: 'Integration Tests', status: 'completed', conclusion: 'failure', duration: 180, started_at: '2026-08-28T14:28:25Z', completed_at: '2026-08-28T14:31:25Z',
          logs: `[2026-08-28T14:30:12Z] Running integration test suite...
[2026-08-28T14:30:15Z] ✓ OAuth flow tests (12 passed)
[2026-08-28T14:30:18Z] ✓ JWT validation tests (8 passed)
[2026-08-28T14:30:22Z] ✗ TOTP MFA tests
[2026-08-28T14:30:22Z]   FAIL tests/integration/mfa-totp.spec.ts
[2026-08-28T14:30:22Z]   ● TOTP MFA Flow › should reject expired TOTP tokens
[2026-08-28T14:30:22Z]
[2026-08-28T14:30:22Z]     Error: Expected UnauthorizedException but received 200 OK
[2026-08-28T14:30:22Z]       at Object.<anonymous> (tests/integration/mfa-totp.spec.ts:67:5)
[2026-08-28T14:30:22Z]
[2026-08-28T14:30:22Z]     The TOTP verification window=1 allows the previous token,
[2026-08-28T14:30:22Z]     which means recently-expired tokens are still accepted.
[2026-08-28T14:30:22Z]     Test expects strict expiration but implementation uses window.
[2026-08-28T14:30:22Z]
[2026-08-28T14:30:23Z]   Tests: 1 failed, 20 passed, 21 total
[2026-08-28T14:30:23Z]   Time:  178.4s` },
        { name: 'Security Scan', status: 'completed', conclusion: 'success', duration: 90, started_at: '2026-08-28T14:31:30Z', completed_at: '2026-08-28T14:33:00Z' },
        { name: 'Build & Push Docker', status: 'skipped', conclusion: 'skipped', duration: 0 },
      ],
    },
    {
      id: 1000,
      name: 'CI Pipeline',
      status: 'completed',
      conclusion: 'success',
      head_sha: 'b2c3d4e',
      head_branch: 'hotfix/token-refresh',
      event: 'push',
      created_at: '2026-08-28T11:10:00Z',
      updated_at: '2026-08-28T11:25:00Z',
      run_number: 846,
      jobs: [
        { name: 'Lint & Format', status: 'completed', conclusion: 'success', duration: 42 },
        { name: 'Unit Tests', status: 'completed', conclusion: 'success', duration: 115 },
        { name: 'Integration Tests', status: 'completed', conclusion: 'success', duration: 165 },
        { name: 'Security Scan', status: 'completed', conclusion: 'success', duration: 88 },
        { name: 'Build & Push Docker', status: 'completed', conclusion: 'success', duration: 210 },
      ],
    },
    {
      id: 999,
      name: 'Security Scan',
      status: 'completed',
      conclusion: 'success',
      head_sha: 'e1f2a3b',
      head_branch: 'main',
      event: 'push',
      created_at: '2026-08-24T10:05:00Z',
      updated_at: '2026-08-24T10:15:00Z',
      run_number: 845,
      jobs: [
        { name: 'Snyk Vulnerability Scan', status: 'completed', conclusion: 'success', duration: 120 },
        { name: 'SAST Analysis', status: 'completed', conclusion: 'success', duration: 180 },
        { name: 'License Compliance', status: 'completed', conclusion: 'success', duration: 45 },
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
        { name: 'Lint', status: 'completed', conclusion: 'success', duration: 30 },
        { name: 'Unit Tests', status: 'completed', conclusion: 'success', duration: 95 },
        { name: 'PCI Compliance Check', status: 'completed', conclusion: 'success', duration: 150 },
        { name: 'E2E Payment Tests', status: 'completed', conclusion: 'success', duration: 240 },
        { name: 'Deploy to Staging', status: 'completed', conclusion: 'success', duration: 180 },
      ],
    },
  ],
  'cloud-orchestrator': [
    {
      id: 3001,
      name: 'Cloud CI',
      status: 'completed',
      conclusion: 'failure',
      head_sha: 'co01a2b',
      head_branch: 'feature/multi-region-failover',
      event: 'push',
      created_at: '2026-08-28T18:50:00Z',
      updated_at: '2026-08-28T19:15:00Z',
      run_number: 1205,
      jobs: [
        { name: 'Go Lint', status: 'completed', conclusion: 'success', duration: 35 },
        { name: 'Unit Tests', status: 'completed', conclusion: 'success', duration: 145 },
        { name: 'Integration Tests', status: 'completed', conclusion: 'success', duration: 320 },
        { name: 'K8s Conformance', status: 'completed', conclusion: 'failure', duration: 280,
          logs: `[2026-08-28T19:08:00Z] Running Kubernetes conformance tests...
[2026-08-28T19:09:15Z] ✓ Pod scheduling (24 passed)
[2026-08-28T19:10:30Z] ✓ Service discovery (18 passed)
[2026-08-28T19:11:45Z] ✗ Multi-region failover
[2026-08-28T19:11:45Z]   FAIL pkg/failover/controller_test.go:156
[2026-08-28T19:11:45Z]   TestFailoverController_ConcurrentHealthEvents
[2026-08-28T19:11:45Z]
[2026-08-28T19:11:45Z]     race detected during execution:
[2026-08-28T19:11:45Z]     goroutine 42 at pkg/failover/controller.go:87
[2026-08-28T19:11:45Z]       fc.primary = candidate.Name (write)
[2026-08-28T19:11:45Z]     goroutine 38 at pkg/failover/controller.go:45
[2026-08-28T19:11:45Z]       if event.Region == fc.primary (read)
[2026-08-28T19:11:45Z]
[2026-08-28T19:11:45Z]     Data race: concurrent read/write on fc.primary field.
[2026-08-28T19:11:45Z]     The failoverMu lock is acquired in initiateFailover()
[2026-08-28T19:11:45Z]     but MonitorHealth() reads fc.primary without the lock.
[2026-08-28T19:11:46Z]
[2026-08-28T19:11:46Z]   Tests: 1 failed, 42 passed, 43 total` },
        { name: 'Build Binaries', status: 'skipped', conclusion: 'skipped', duration: 0 },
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
      commits: [{ id: 'a1b2c3d', message: 'feat: implement TOTP-based MFA enrollment flow', author: 'sarah-chen' }],
      head_commit: { id: 'a1b2c3d', message: 'feat: implement TOTP-based MFA enrollment flow' },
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
      workflow_run: { name: 'CI Pipeline', conclusion: 'failure', head_branch: 'feature/mfa-totp' },
    },
  },
  {
    id: 'evt_004',
    type: 'push',
    repo: 'payment-gateway',
    timestamp: '2026-08-28T09:15:00Z',
    sender: 'alex-kumar',
    payload: {
      ref: 'refs/heads/feature/3ds-v2',
      commits: [{ id: 'pg01a2b', message: 'feat: integrate Stripe Payment Intents v2', author: 'alex-kumar' }],
    },
  },
  {
    id: 'evt_005',
    type: 'issues',
    action: 'opened',
    repo: 'cloud-orchestrator',
    timestamp: '2026-08-28T12:00:00Z',
    sender: 'emma-wilson',
    payload: {
      action: 'opened',
      issue: { number: 189, title: 'GPU scheduler doesn\'t respect node taints', labels: ['bug', 'scheduling'] },
    },
  },
  {
    id: 'evt_006',
    type: 'workflow_run',
    action: 'completed',
    repo: 'cloud-orchestrator',
    timestamp: '2026-08-28T19:15:00Z',
    sender: 'github-actions',
    payload: {
      action: 'completed',
      workflow_run: { name: 'Cloud CI', conclusion: 'failure', head_branch: 'feature/multi-region-failover' },
    },
  },
];

const DEMO_FILE_TREE = {
  'auth-service': [
    { path: 'src', type: 'dir' },
    { path: 'src/auth', type: 'dir' },
    { path: 'src/auth/auth.controller.ts', type: 'file', size: 2450 },
    { path: 'src/auth/auth.service.ts', type: 'file', size: 3820 },
    { path: 'src/auth/auth.module.ts', type: 'file', size: 890 },
    { path: 'src/auth/jwt', type: 'dir' },
    { path: 'src/auth/jwt/jwt.module.ts', type: 'file', size: 560 },
    { path: 'src/auth/jwt/jwt.service.ts', type: 'file', size: 2100 },
    { path: 'src/auth/jwt/refresh-token.service.ts', type: 'file', size: 3200 },
    { path: 'src/auth/jwt/token-cache.service.ts', type: 'file', size: 980 },
    { path: 'src/auth/oauth', type: 'dir' },
    { path: 'src/auth/oauth/oauth.service.ts', type: 'file', size: 2800 },
    { path: 'src/auth/oauth/pkce-callback.controller.ts', type: 'file', size: 1900 },
    { path: 'src/auth/mfa', type: 'dir' },
    { path: 'src/auth/mfa/totp.controller.ts', type: 'file', size: 1450 },
    { path: 'src/auth/mfa/totp.service.ts', type: 'file', size: 2650 },
    { path: 'src/auth/mfa/mfa-secret.entity.ts', type: 'file', size: 680 },
    { path: 'src/auth/passkey', type: 'dir' },
    { path: 'src/auth/passkey/webauthn.controller.ts', type: 'file', size: 1800 },
    { path: 'src/auth/passkey/webauthn.service.ts', type: 'file', size: 2400 },
    { path: 'src/auth/guards', type: 'dir' },
    { path: 'src/auth/guards/auth.guard.ts', type: 'file', size: 890 },
    { path: 'src/auth/guards/session.guard.ts', type: 'file', size: 1200 },
    { path: 'src/auth/guards/rate-limit.guard.ts', type: 'file', size: 1100 },
    { path: 'src/auth/guards/mfa.guard.ts', type: 'file', size: 750 },
    { path: 'src/auth/session', type: 'dir' },
    { path: 'src/auth/session/session.config.ts', type: 'file', size: 620 },
    { path: 'src/auth/session/redis-session.store.ts', type: 'file', size: 980 },
    { path: 'tests', type: 'dir' },
    { path: 'tests/mfa/totp.spec.ts', type: 'file', size: 3400 },
    { path: 'tests/integration/oauth-pkce.spec.ts', type: 'file', size: 4200 },
    { path: 'docs', type: 'dir' },
    { path: 'docs/api/mfa.md', type: 'file', size: 2100 },
    { path: '.github/workflows/ci.yml', type: 'file', size: 1800 },
    { path: '.github/workflows/security.yml', type: 'file', size: 1200 },
    { path: 'package.json', type: 'file', size: 1400 },
    { path: 'Dockerfile', type: 'file', size: 850 },
    { path: 'README.md', type: 'file', size: 4500 },
  ],
  'payment-gateway': [
    { path: 'src', type: 'dir' },
    { path: 'src/providers', type: 'dir' },
    { path: 'src/providers/stripe', type: 'dir' },
    { path: 'src/providers/stripe/payment-intent.service.js', type: 'file', size: 3200 },
    { path: 'src/providers/stripe/webhook.handler.js', type: 'file', size: 2100 },
    { path: 'src/providers/crypto', type: 'dir' },
    { path: 'src/providers/crypto/coinbase.service.js', type: 'file', size: 2800 },
    { path: 'src/refund/refund.processor.js', type: 'file', size: 1800 },
    { path: 'src/fraud', type: 'dir' },
    { path: 'src/fraud/fraud-scorer.js', type: 'file', size: 3600 },
    { path: 'src/fraud/rules-engine.js', type: 'file', size: 2200 },
    { path: 'package.json', type: 'file', size: 1200 },
  ],
  'cloud-orchestrator': [
    { path: 'cmd', type: 'dir' },
    { path: 'cmd/orchestrator/main.go', type: 'file', size: 1800 },
    { path: 'pkg', type: 'dir' },
    { path: 'pkg/failover', type: 'dir' },
    { path: 'pkg/failover/controller.go', type: 'file', size: 4500 },
    { path: 'pkg/failover/health_probe.go', type: 'file', size: 2800 },
    { path: 'pkg/scheduler', type: 'dir' },
    { path: 'pkg/scheduler/gpu_scheduler.go', type: 'file', size: 3800 },
    { path: 'pkg/mesh', type: 'dir' },
    { path: 'pkg/mesh/sidecar/injector.go', type: 'file', size: 2200 },
    { path: 'go.mod', type: 'file', size: 800 },
  ],
};

export {
  DEMO_REPOS,
  DEMO_COMMITS,
  DEMO_PULL_REQUESTS,
  DEMO_CICD,
  DEMO_WEBHOOK_EVENTS,
  DEMO_FILE_TREE,
};
