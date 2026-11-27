import { BrowserRouter } from 'react-router';
import { AppRoutes } from '@/app/AppRoutes';
import { AppProviders } from '@/app/providers';
import { BackendWakeupGate } from '@/components/shared/BackendWakeupGate';
import { Toaster } from '@/components/ui/sonner';

export function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <BackendWakeupGate>
          <AppRoutes />
        </BackendWakeupGate>
      </BrowserRouter>
      <Toaster />
    </AppProviders>
  );
}
