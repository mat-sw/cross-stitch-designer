import { ReactNode } from 'react';

export default function Keycap({ children }: { children: ReactNode }) {
    return <kbd className="keycap">{children}</kbd>;
}
