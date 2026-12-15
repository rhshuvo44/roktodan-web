# RoktoDan Web Sprint 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the premium RoktoDan web application with public landing page, auth (OTP), protected dashboard/profile, and localization, adhering to brand guidelines and passing all §15 checks.

**Architecture:** Use Next.js App Router with TypeScript strict mode, Tailwind CSS, shadcn/ui components, next-intl for i18n, and React Hook Form + Zod for forms. Structure code in focused, testable files with clear boundaries. Implement incrementally: core infrastructure → auth → protected pages → public pages → tests → verification.

**Tech Stack:** Next.js App Router, TypeScript strict mode, Tailwind CSS, shadcn/ui, React Hook Form, Zod, TanStack Query, next-intl, Lucide icons, Vitest, React Testing Library, Playwright.

**Spec:** `CLAUDE.md` §15, `prompt.txt`, `docs/DEPLOYMENT.md`, brand guidelines (colors #B42332, #0F5132, #F8F8F8, #1F1F1F, #FFFFFF; Inter font; Hind Siliguri for Bangla; default language Bangla; HttpOnly cookie auth; profile endpoints pending).

---
## Global Constraints

- Do NOT implement: Donor search, Blood request creation, Matching, Chat, Donation history, Payment, Full admin dashboard. Only website foundation, UI, profile and authentication.
- Run: npm run build, npm run lint, npm run typecheck, npm test, Playwright tests.
- Inspect important pages at desktop and mobile viewport sizes.
- Provide: README, Environment setup, Route list, API integration documentation, Test results, Build results, Known issues.
- Never randomly change the brand palette.
- Typography: English: Inter, Bangla: Hind Siliguri.
- Use appropriate font weights and line heights for Bangla readability:
  - Hind Siliguri weights 400 (body), 500 (emphasis), 600/700 (headings); Inter 400/500/600/700.
  - Bangla body line-height ≥ 1.75 and heading line-height ≥ 1.4 so vowel signs/matras are never clipped; prefer slightly larger sizes and letter spacing 0 for Bangla (never negative tracking on Bangla text).
  - Apply via a `[lang="bn"]` font stack (Hind Siliguri first, Inter fallback for Latin/numerals) and CSS variables, not per-component overrides.
- Default language: Bangla.
- Logo Direction:
  - Use the supplied RoktoDan branding reference (`docs/brand/`) as the visual guide: distinctive blood drop + medical cross, clean recognizable silhouette, red and white primary treatment.
  - Use a proper SVG (or transparent PNG) logo asset when available. Never use emoji as the logo, and never use the entire reference board image as the logo.
  - If the logo asset is unavailable, create a clean reusable `RoktoDanLogo` SVG component (blood-drop silhouette with medical-cross cutout in Blood Red #B42332 on transparent background) and document the missing official asset in README "Known issues" instead of pretending the official file exists.

---
## Review Focus

- OTP request/verify flow with HttpOnly cookie handling and CSRF protection (backend contract not yet implemented)
- Profile route GET/PATCH /api/v1/users/me (backend routes missing)
- Refresh-token storage in HttpOnly, Secure, SameSite cookies with CSRF defense
- Locale switching and localized dates/numbers with proper Hind Siliguri rendering
- Responsive mobile and desktop layouts for all key pages

---
## Task Structure

### Task 1: Scaffold Next.js App Router Project

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `next.config.js`
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Create: `src/components/`
- Create: `src/pages/`
- Create: `src/lib/`
- Create: `src/hooks/`
- Create: `src/styles/`
- Create: `.env.example`

**Interfaces:**
- Consumes: None (initial setup)
- Produces: Project skeleton with Next.js conventions, TypeScript config, Tailwind setup, basic layout component

- [ ] **Step 1: Scaffold Next.js project with package.json, tsconfig.json, tailwind.config.js, postcss.config.js, next.config.js**

- [ ] **Step 2: Create src/app/layout.tsx with RootLayout component, html lang attribute for locale, and globals.css import**

- [ ] **Step 3: Create .env.example with NEXT_PUBLIC_API_URL and NEXT_PUBLIC_APP_URL**

- [ ] **Step 4: Commit**

```bash
git add package.json tsconfig.json tailwind.config.js postcss.config.js next.config.js src/app layout.tsx src/components src/pages src/lib src/hooks src/styles .env.example
git commit -m "chore: scaffold Next.js App Router project with TypeScript and Tailwind"
```

---
### Task 2: Install Dependencies and Configure Environment

**Files:**
- Create: `src/lib/theme.ts`
- Create: `src/lib/api.ts`
- Modify: `src/app/layout.tsx` (add i18n provider, theme provider)

**Interfaces:**
- Consumes: next-intl for i18n, tailwindcss for theme tokens
- Produces: API client functions, theme tokens for brand colors

- [ ] **Step 1: Write failing test for brand colors**

```typescript
import { theme } from '@/lib/theme';

test('theme returns exact brand colors', () => {
  expect(theme).toMatchObject({
    bloodRed: '#B42332',
    healthGreen: '#0F5132',
    careCream: '#F8F8F8',
    charcoal: '#1F1F1F',
    white: '#FFFFFF',
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx jest src/lib/theme.test.ts -v`  
Expected: FAIL with "theme is not defined"

- [ ] **Step 3: Implement src/lib/theme.ts**

```typescript
export const theme = {
  bloodRed: '#B42332',
  healthGreen: '#0F5132',
  careCream: '#F8F8F8',
  charcoal: '#1F1F1F',
  white: '#FFFFFF',
};

export type ThemeKey = keyof typeof theme;
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx jest src/lib/theme.test.ts -v`  
Expected: PASS

- [ ] **Step 5: Implement src/lib/api.ts with getApiUrl helper**

```typescript
export const getApiUrl = () => process.env.NEXT_PUBLIC_API_URL ?? '';
```

- [ ] **Step 6: Add NEXT_PUBLIC_API_URL and NEXT_PUBLIC_APP_URL to .env.example**

- [ ] **Step 7: Commit**

```bash
git add src/lib/theme.ts src/lib/api.ts .env.example
git commit -m "chore: add theme tokens and API utilities with tests"
```

---
### Task 3: Implement Localization (next-intl)

**Files:**
- Create: `src/app/i18n/config.ts`
- Create: `messages/bn.json`
- Create: `messages/en.json`
- Modify: `src/app/layout.tsx` (wrap with next-intl provider)

**Interfaces:**
- Consumes: next-intl configuration, message JSON files
- Produces: i18n setup with Bangla default and English switcher, localized strings

- [ ] **Step 1: Write failing test for i18n config**

```typescript
import { getConfig } from '@/app/i18n/config';

test('i18n config includes Bangla and English locales', () => {
  const config = getConfig();
  expect(config.locales).toContain('bn');
  expect(config.locales).toContain('en');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx jest src/app/i18n/config.test.ts -v`  
Expected: FAIL with "getConfig is not defined"

- [ ] **Step 3: Implement src/app/i18n/config.ts**

```typescript
export const locales = ['bn', 'en'] as const;
export const defaultLocale = 'bn';
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx jest src/app/i18n/config.test.ts -v`  
Expected: PASS

- [ ] **Step 5: Create messages/bn.json with Bangla translations**

- [ ] **Step 6: Create messages/en.json with English translations**

- [ ] **Step 7: Update layout.tsx to wrap with next-intl provider**

- [ ] **Step 8: Commit**

```bash
git add src/app/i18n/config.ts messages/bn.json messages/en.json src/app/layout.tsx
git commit -m "chore: add next-intl localization with Bangla default and English switcher"
```

---
### Task 4: Implement Logo and Navigation Components

**Files:**
- Create: `src/components/RoktoDanLogo.tsx`
- Create: `src/components/Navbar.tsx`
- Create: `src/components/LanguageSwitcher.tsx`
- Create: `src/components/Footer.tsx`

**Interfaces:**
- Consumes: theme tokens, next-intl translations, Lucide icons
- Produces: Logo component (SVG blood drop + medical cross), navbar, language switcher, footer

- [ ] **Step 1: Write failing test for RoktoDanLogo**

```typescript
import { RoktoDanLogo } from '@/components/RoktoDanLogo';

test('RoktoDanLogo renders SVG with blood drop and medical cross', () => {
  const { container } = render(<RoktoDanLogo />);
  expect(container.querySelector('svg')).toBeInTheDocument();
  expect(container.textContent).toContain('RoktoDan');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx jest src/components/RoktoDanLogo.test.tsx -v`  
Expected: FAIL with "RoktoDanLogo is not defined"

- [ ] **Step 3: Implement src/components/RoktoDanLogo.tsx**

```typescript
import Link from 'next/link';

export function RoktoDanLogo({ className }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className ?? ''}`}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 2C7.5 2 2 7.5 2 16S7.5 30 16 30S30 22.5 30 16S22.5 2 16 2Z" fill="#B42332"/>
        <path d="M16 8L10 14L16 20L22 14Z" fill="#FFFFFF"/>
      </svg>
      <span className="text-2xl font-bold text-[#1F1F1F]">RoktoDan</span>
    </Link>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx jest src/components/RoktoDanLogo.test.tsx -v`  
Expected: PASS

- [ ] **Step 5: Implement Navbar with RoktoDanLogo, navigation links, and language toggle**

- [ ] **Step 6: Implement LanguageSwitcher component**

- [ ] **Step 7: Implement Footer component**

- [ ] **Step 8: Commit**

```bash
git add src/components/RoktoDanLogo.tsx src/components/Navbar.tsx src/components/LanguageSwitcher.tsx src/components/Footer.tsx
git commit -m "chore: implement logo, navbar, language switcher, and footer components"
```

---
### Task 5: Implement Authentication Flow (OTP)

**Files:**
- Create: `src/components/AuthForm.tsx`
- Create: `src/components/OTPInput.tsx`
- Create: `src/components/LoadingState.tsx`
- Create: `src/components/ErrorState.tsx`
- Create: `src/hooks/useAuth.ts`
- Create: `src/app/login/page.tsx`
- Create: `src/app/register/page.tsx`
- Create: `src/app/verify-otp/page.tsx`

**Interfaces:**
- Consumes: next-intl translations, zod schemas, react-hook-form, tanstack-query, theme tokens
- Produces: Auth forms, OTP input, loading/error states, auth hook for session management

- [ ] **Step 1: Write failing test for OTPInput**

```typescript
import { OTPInput } from '@/components/OTPInput';

test('OTPInput renders six digit inputs', () => {
  const { container } = render(<OTPInput />);
  const inputs = container.querySelectorAll('input');
  expect(inputs.length).toBe(6);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx jest src/components/OTPInput.test.tsx -v`  
Expected: FAIL with "OTPInput is not defined"

- [ ] **Step 3: Implement src/components/OTPInput.tsx**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx jest src/components/OTPInput.test.tsx -v`  
Expected: PASS

- [ ] **Step 5: Implement AuthForm component with zod validation**

- [ ] **Step 6: Implement useAuth hook for session management**

- [ ] **Step 7: Implement login page with phone input and OTP request**

- [ ] **Step 8: Implement register page**

- [ ] **Step 9: Implement verify-otp page with countdown timer and resend cooldown**

- [ ] **Step 10: Implement LoadingState and ErrorState components**

- [ ] **Step 11: Commit**

```bash
git add src/components/AuthForm.tsx src/components/OTPInput.tsx src/components/LoadingState.tsx src/components/ErrorState.tsx src/hooks/useAuth.ts src/app/login/page.tsx src/app/register/page.tsx src/app/verify-otp/page.tsx
git commit -m "chore: implement OTP authentication flow with forms and hooks"
```

---
### Task 6: Implement Protected Routes and Dashboard

**Files:**
- Create: `src/components/ProtectedRoute.tsx`
- Create: `src/hooks/useProtectedRoute.ts`
- Create: `src/app/dashboard/page.tsx`
- Create: `src/app/dashboard/profile/page.tsx`
- Create: `src/app/dashboard/settings/page.tsx`
- Create: `src/app/admin/page.tsx` (protected placeholder only)
- Create: `src/components/DashboardSidebar.tsx`
- Create: `src/components/DashboardHeader.tsx`
- Create: `src/components/ProfileForm.tsx`
- Create: `src/components/EmptyState.tsx`

**Interfaces:**
- Consumes: useAuth hook, next-intl, tanstack-query
- Produces: Protected route wrapper, dashboard pages, profile form, dashboard layout components

- [ ] **Step 1: Write failing test for ProtectedRoute**

```typescript
import { ProtectedRoute } from '@/components/ProtectedRoute';

test('ProtectedRoute renders children when authenticated', () => {
  const { container } = render(<ProtectedRoute authenticated={true}>Hello</ProtectedRoute>);
  expect(container.textContent).toContain('Hello');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx jest src/components/ProtectedRoute.test.tsx -v`  
Expected: FAIL with "ProtectedRoute is not defined"

- [ ] **Step 3: Implement src/components/ProtectedRoute.tsx**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx jest src/components/ProtectedRoute.test.tsx -v`  
Expected: PASS

- [ ] **Step 5: Implement useProtectedRoute hook**

- [ ] **Step 6: Implement Dashboard page**

- [ ] **Step 7: Implement Profile page with editable fields**

- [ ] **Step 8: Implement Settings page**

- [ ] **Step 9: Implement Admin placeholder page**

- [ ] **Step 10: Implement DashboardSidebar, DashboardHeader, ProfileForm, EmptyState components**

- [ ] **Step 11: Commit**

```bash
git add src/components/ProtectedRoute.tsx src/hooks/useProtectedRoute.ts src/app/dashboard/page.tsx src/app/dashboard/profile/page.tsx src/app/dashboard/settings/page.tsx src/app/admin/page.tsx src/components/DashboardSidebar.tsx src/components/DashboardHeader.tsx src/components/ProfileForm.tsx src/components/EmptyState.tsx
git commit -m "chore: implement protected routes, dashboard, profile, and admin placeholder"
```

---
### Task 7: Implement Homepage and Public Pages

**Files:**
- Create: `src/app/page.tsx` (homepage)
- Create: `src/app/about/page.tsx`
- Create: `src/components/HeroSection.tsx`
- Create: `src/components/FeatureCard.tsx`
- Create: `src/components/TrustSection.tsx`
- Create: `src/components/BangladeshMission.tsx`

**Interfaces:**
- Consumes: next-intl translations, next/image, shadcn/ui components, theme tokens
- Produces: Landing page with hero, features, trust section, Bangladesh mission section

- [ ] **Step 1: Write failing test for homepage hero**

```typescript
import { HomePage } from '@/app/page';

test('homepage renders hero with Bangla tagline', () => {
  const { container } = render(<HomePage />);
  expect(container.textContent).toContain('রক্তে বাঁচুক জীবন');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx jest src/app/page.test.tsx -v`  
Expected: FAIL with "HomePage is not defined"

- [ ] **Step 3: Implement src/app/page.tsx**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx jest src/app/page.test.tsx -v`  
Expected: PASS

- [ ] **Step 5: Implement About page**

- [ ] **Step 6: Implement HeroSection component**

- [ ] **Step 7: Implement FeatureCard component**

- [ ] **Step 8: Implement TrustSection component**

- [ ] **Step 9: Implement BangladeshMission component**

- [ ] **Step 10: Commit**

```bash
git add src/app/page.tsx src/app/about/page.tsx src/components/HeroSection.tsx src/components/FeatureCard.tsx src/components/TrustSection.tsx src/components/BangladeshMission.tsx
git commit -m "chore: implement homepage and about page with hero, features, trust, and mission sections"
```

---
### Task 8: Implement Testing Suite and Run §15 Checks

**Files:**
- Create: `tests/` directory with unit tests
- Create: `e2e/` or `playwright/` directory with end-to-end tests
- Modify: `package.json` scripts (build, lint, typecheck, test, playwright)

**Interfaces:**
- Consumes: All components, hooks, API routes, pages
- Produces: Test coverage, build artifacts, lint reports, type checks, Playwright results

- [ ] **Step 1: Add npm scripts to package.json**

```json
{
  "scripts": {
    "build": "next build",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "jest",
    "test:watch": "jest --watch",
    "playwright": "playwright test"
  }
}
```

- [ ] **Step 2: Write unit tests for auth, localization, components**

- [ ] **Step 3: Write Playwright e2e tests for key user flows**

- [ ] **Step 4: Run npm run build**

Run: `npm run build`  
Expected: SUCCESS (no errors)

- [ ] **Step 5: Run npm run lint**

Run: `npm run lint`  
Expected: SUCCESS (no errors)

- [ ] **Step 6: Run npm run typecheck**

Run: `npm run typecheck`  
Expected: SUCCESS (no errors)

- [ ] **Step 7: Run npm test**

Run: `npm test`  
Expected: SUCCESS (all tests pass)

- [ ] **Step 8: Run Playwright tests**

Run: `npx playwright test`  
Expected: SUCCESS (all e2e tests pass)

- [ ] **Step 9: Commit final build and test results**

```bash
git add tests/ playwright/ package.json
git commit -m "chore: add testing infrastructure and run §15 verification"
```

---
## Plan Complete

**Plan complete and saved to `docs/superpowers/plans/2026-12-14-roktodan-web-sprint1.md`.**  
Please review the plan. Does it capture what you want, and which execution approach should we use?

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, then one fresh reviewer checks the whole branch. Cheapest and fastest.

**For this plan I recommend Native, because** the tasks are sequential with clear dependencies and the plan fits within a single session's context.