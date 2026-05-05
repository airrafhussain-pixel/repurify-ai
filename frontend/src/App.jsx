import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

/**
 * App.jsx — Route map for Repurify
 *
 * PUBLIC routes (no auth needed):
 *   /          → LandingPage  — marketing page, links to /register and /login
 *   /login     → LoginPage    — calls POST /api/auth/login
 *   /register  → RegisterPage — calls POST /api/auth/register
 *
 * PROTECTED routes (require valid JWT in localStorage):
 *   All wrapped by <ProtectedRoute> which:
 *     1. Checks AuthContext.isAuthenticated
 *     2. If false → redirects to /login
 *     3. If true  → renders <AppShell> (sidebar + content area) then the page
 *
 *   /dashboard  → DashboardPage  — fetches content + outputs counts from backend
 *   /editor     → EditorPage     — saves content + calls Gemini via backend
 *   /editor/:id → EditorPage     — loads existing content for re-generation
 *   /outputs    → OutputsPage    — fetches all outputs, supports filter/search
 *   /brand      → BrandPage      — CRUD for brand voice profiles
 *
 * CODE SPLITTING: Every page is lazy-loaded (React.lazy + Suspense).
 * This means the browser only downloads each page's JS when first visited.
 * Initial bundle is tiny — only loads App, AuthContext, and the router.
 */

const LandingPage   = lazy(() => import('./pages/LandingPage'));
const LoginPage     = lazy(() => import('./pages/LoginPage'));
const RegisterPage  = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const EditorPage    = lazy(() => import('./pages/EditorPage'));
const OutputsPage   = lazy(() => import('./pages/OutputsPage'));
const BrandPage     = lazy(() => import('./pages/BrandPage'));
const NotFoundPage  = lazy(() => import('./pages/NotFoundPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry:     1,
      staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
    },
  },
});

function PageLoader() {
  return (
    <div className="app-loading">
      <div className="app-loading__spinner" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public */}
              <Route path="/"         element={<LandingPage />} />
              <Route path="/login"    element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected — ProtectedRoute checks auth, wraps in AppShell */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard"  element={<DashboardPage />} />
                <Route path="/editor"     element={<EditorPage />} />
                <Route path="/editor/:id" element={<EditorPage />} />
                <Route path="/outputs"    element={<OutputsPage />} />
                <Route path="/brand"      element={<BrandPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background:  'var(--bg-elevated)',
              color:       'var(--text-primary)',
              border:      '1px solid var(--border)',
              fontFamily:  "'Instrument Sans', sans-serif",
              fontSize:    '14px',
              borderRadius:'10px',
            },
            success: { iconTheme: { primary: '#34d399', secondary: '#0d0d10' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#0d0d10' } },
          }}
        />
      </AuthProvider>
    </QueryClientProvider>
  );
}
