import { useEffect, useRef } from "react";

const API = '/api';

async function requestAuthorization() {
    const res = await fetch(`${API}/requestAuthorization`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const { url, state } = await res.json();

    //save the state to verify it later
    sessionStorage.setItem("state", state);
    window.location.href = url;
}

type LoginProps = { onToken: (token: string) => void };

function Login({ onToken }: LoginProps) {
    const handled = useRef(false);

    useEffect(() => {
        //only run once
        if (handled.current) return;
        handled.current = true;

        //get params
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        const state = params.get("state");
        const error = params.get("error");

        //If there's an error or no code in the URL, return
        if (error) {
            console.error("Spotify authorization failed:", error);
            return;
        }
        if (!code) return;

        //Else, we get the state from the URL and see if it matches with the saved state
        const savedState = sessionStorage.getItem("state");
        if (!state || state !== savedState) {
            console.error("State mismatch");
            return;
        }
        sessionStorage.removeItem("state");

        //remove code from URL
        window.history.replaceState({}, "", window.location.pathname);

        //get the access token with the code
        async function getAccessToken() {
            const res = await fetch(`${API}/getAccessToken`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code }),
            });
            if (!res.ok) throw new Error("Failed to get access token");

            //set the token in the App.tsx
            const data = await res.json();
            onToken(data.access_token);
        }

        getAccessToken().catch(console.error);
    }, [onToken]);

    return (
        <div className="App">
            <header className="App-header">
                <button
                    className="btn-spotify"
                    onClick={() => requestAuthorization().catch(console.error)}
                >
                    Login with Spotify
                </button>
            </header>
        </div>
    );
}

export default Login;