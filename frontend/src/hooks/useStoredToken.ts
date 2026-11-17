import { useEffect, useState } from "react";

const TOKEN_KEY = "accessToken";

export function useStoredToken(newToken?: string | null)
{
    const [accessToken, setAccessToken] = useState<string | null>(
        () => localStorage.getItem("accessToken")
    );

    //login/refresh (set token)
    useEffect(() => {
        if (newToken) {
            localStorage.setItem("accessToken", newToken);
            setAccessToken(newToken);
        }
    }, [newToken]);

    //logout (remove token)
    const logout = () => {
        localStorage.removeItem("accessToken");
        setAccessToken(null);
        window.location.href = "/"
    };

    return { accessToken, logout };
}