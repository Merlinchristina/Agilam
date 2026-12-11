import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SiteDataProvider } from './context/SiteDataContext';
import { PublicLayout } from './components/PublicLayout';
import { SplashScreen } from './components/SplashScreen';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ProgramsPage = lazy(() =>
  import('./pages/ProgramsPage').then((m) => ({ default: m.ProgramsPage })),
);
const AchievementsPage = lazy(() =>
  import('./pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage })),
);
const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);

function RouteFallback() {
  return <div className="min-h-[60svh] w-full bg-[#FFF8E5]" aria-hidden="true" />;
}

function SplashGate() {
  const location = useLocation();
  const [splashState, setSplashState] = useState<{
    key: number;
    pathname: string;
    isRouteChange: boolean;
  } | null>(() => ({
    key: 0,
    pathname: location.pathname,
    isRouteChange: false,
  }));
  const prevPathnameRef = useRef(location.pathname);

  useLayoutEffect(() => {
    if (location.pathname !== prevPathnameRef.current) {
      prevPathnameRef.current = location.pathname;
      setSplashState((prev) => ({
        key: (prev?.key ?? 0) + 1,
        pathname: location.pathname,
        isRouteChange: true,
      }));
    }
  }, [location.pathname]);

  if (!splashState) return null;
  return (
    <SplashScreen
      key={splashState.key}
      pathname={splashState.pathname}
      isRouteChange={splashState.isRouteChange}
      onComplete={() => setSplashState(null)}
    />
  );
}

function BookRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/contact${search}#booking`} replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <SiteDataProvider>
        <SplashGate />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
            <Route
              path="/about"
              element={
                <PublicLayout>
                  <AboutPage />
                </PublicLayout>
              }
            />
            <Route
              path="/programs"
              element={
                <PublicLayout>
                  <ProgramsPage />
                </PublicLayout>
              }
            />
            <Route path="/founder" element={<Navigate to="/about#founder" replace />} />
            <Route
              path="/achievements"
              element={
                <PublicLayout>
                  <AchievementsPage />
                </PublicLayout>
              }
            />
            <Route
              path="/gallery"
              element={
                <PublicLayout>
                  <GalleryPage />
                </PublicLayout>
              }
            />
            <Route path="/book" element={<BookRedirect />} />
            <Route
              path="/contact"
              element={
                <PublicLayout>
                  <ContactPage />
                </PublicLayout>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </SiteDataProvider>
    </BrowserRouter>
  );
}

export default App;
