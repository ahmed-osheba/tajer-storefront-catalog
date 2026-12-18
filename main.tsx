import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlatformBar } from './components/Brand';
import { CatalogScreen } from './features/catalog/CatalogScreen';
import './index.css';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen">
          <PlatformBar />
          <Routes>
            {/* Same address shape as the platform's store preview: /s/<store-slug> */}
            <Route path="/s/:storeSlug" element={<CatalogScreen />} />
            <Route path="*" element={<Navigate to="/s/nakhla" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
