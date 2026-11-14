import { createContext, useContext, type ReactNode } from "react";

interface AuthContextProps 
{
    accessToken: string,
    children: ReactNode
}

const AuthContext = createContext<string>("");;

export function AuthProvider({ accessToken, children }: AuthContextProps) {
    return (
        <AuthContext.Provider value={accessToken}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAccessToken = () => useContext(AuthContext);