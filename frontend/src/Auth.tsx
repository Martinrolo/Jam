import { useState, useEffect, useRef } from "react"
import type { TokenResponse } from "./misc/types";
import { API } from "./misc/constants";

async function getToken(code: string): Promise<TokenResponse> {
    const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data: TokenResponse = await res.json();
    return data;
}

async function refresh(refreshToken : string)
{
    const res = await fetch(`${API}/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data: TokenResponse = await res.json();
    return data;
}

export default function useAuth(code : string) {
    const [accessToken, setAccessToken] = useState<string>()
    const [refreshToken, setRefreshToken] = useState<string>()
    const [expiresIn, setExpiresIn] = useState<number>()
    const [error, setError] = useState<string>();
    const exchanged = useRef(false)

    //Authenticating with the code of the URL
    useEffect(() => {
        //if there's no code or if we already got it
        if (!code || exchanged.current) return;
        exchanged.current = true

        getToken(code)
            .then((data) => {
                //If we got the token, we set our session data and we are officially logged
                setAccessToken(data.accessToken);
                setRefreshToken(data.refreshToken);
                setExpiresIn(data.expiresIn);
                window.history.replaceState({}, "", "/")
            })
            .catch(() => setError("An error occurred during auth"));


    }, [code])

    //refreshing token every 59 minutes
    useEffect(() => {
        if (!refreshToken || !expiresIn) return
        const interval = setInterval(() => {
            refresh(refreshToken)
                .then((data) => {
                    setAccessToken(data.accessToken);
                    setExpiresIn(data.expiresIn);
                    console.log("REFRESHING TOKEN");
                })
        }, (expiresIn - 60) * 1000)

    return () => clearInterval(interval)
    }, [refreshToken, expiresIn])

    return { accessToken, error }
}