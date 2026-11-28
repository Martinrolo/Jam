import { useState, useEffect, useRef } from "react";
import type { TokenResponse } from "../misc/types";
import { API } from "../misc/constants";

const REFRESH_KEY = "refreshToken";

async function post(path: string, body: object): Promise<TokenResponse> {
    const res = await fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export function logout() {
    localStorage.removeItem(REFRESH_KEY);
    window.location.href = "/";
}

export default function useAuth(code?: string) {
    const [accessToken, setAccessToken] = useState<string>();
    const [expiresIn, setExpiresIn] = useState<number>();
    const [error, setError] = useState<string>();
    const started = useRef(false);

    const refresh = () => {
        const token = localStorage.getItem(REFRESH_KEY);
        if (!token) return;
        post("/refresh", { refreshToken: token })
            .then((data) => {
                setAccessToken(data.accessToken);
                setExpiresIn(data.expiresIn);
            })
            .catch(() => {
                setError("Session expired")
                logout();
            });
    };

    // First load: log in with the code, or refresh with the saved refresh token
    useEffect(() => {
        if (started.current) return;
        started.current = true;

        if (code) {
            post("/login", { code })
                .then((data) => {
                    localStorage.setItem(REFRESH_KEY, data.refreshToken);
                    setAccessToken(data.accessToken);
                    setExpiresIn(data.expiresIn);
                    window.history.replaceState({}, "", "/");
                })
                .catch(() => setError("An error occurred during auth"));
        } else {
            refresh();
        }
    }, []);

    // Refresh 60s before expiry
    useEffect(() => {
        if (!expiresIn) return;
        const interval = setInterval(refresh, (expiresIn - 60) * 1000);
        return () => clearInterval(interval);
    }, [expiresIn]);

    return { accessToken, error };
}