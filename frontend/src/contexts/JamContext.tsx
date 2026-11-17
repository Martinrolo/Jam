import { createContext, useContext, type ReactNode} from "react"
import { useJam } from "../hooks/useJam"

type JamContextValue = ReturnType<typeof useJam>
const JamContext = createContext<JamContextValue | null>(null);

export function JamProvider({
    accessToken,
    children,
}: {
    accessToken: string | null;
    children: ReactNode;
}) {
    const jam = useJam(accessToken); 
    return <JamContext.Provider value={jam}>{children}</JamContext.Provider>;
}

export function useJamContext() {
    const ctx = useContext(JamContext);
    if (!ctx) throw new Error("useJamContext must be used inside <JamProvider>");
    return ctx;
}