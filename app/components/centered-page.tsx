import type { ReactNode } from 'react';

export const CenteredPage = ({ children }: { children: ReactNode }) => (
    <main className="min-h-screen grid place-items-center">
        {children}
    </main>
);