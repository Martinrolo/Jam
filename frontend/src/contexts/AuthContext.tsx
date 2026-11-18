import { createContext, useContext, type ReactNode } from "react";
import useAuth from "../hooks/useAuth";

const AuthContext = createContext<string>("");

export function AuthProvider({ code, children }: { code?: string; children: ReactNode }) {
    const { accessToken, error } = useAuth(code);

    if (error) return <p>Error: {error}</p>;
    if (!accessToken) return <p>Logging in...</p>;

    return <AuthContext.Provider value={accessToken}>{children}</AuthContext.Provider>;
}

export const useAccessToken = () => useContext(AuthContext);