import { MotionConfig } from 'framer-motion';
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { DataProvider } from './lib/store';
import Home from './pages/Home';

const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  return (
    <DataProvider>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<p className="p-8 text-center font-display text-2xl">Abrindo o balcão…</p>}>
                <Admin />
              </Suspense>
            }
          />
          <Route path="*" element={<Home />} />
        </Routes>
      </MotionConfig>
    </DataProvider>
  );
}
