import { useEffect, useRef, useState } from "react";
import './App.css'

const API = "http://127.0.0.1:8888"

async function requestAuthorization()
{
    const res = await fetch(`${API}/requestAuthorization`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    //Get spotify auth URL, which then redirects again to this page
    const { url, state } = await res.json()
    sessionStorage.setItem("state", state);
    window.location.href = url;
}


function getURLCodeAndState()
{
    const urlParams = new URLSearchParams(window.location.search);
    return {
        code: urlParams.get("code"),
        state: urlParams.get("state"),
        error: urlParams.get("error"),
    };
}

async function getAccessToken()
{
    var code = sessionStorage.getItem("code");

    const res = await fetch(`${API}/getAccessToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code }),
    })

    if (!res.ok) throw new Error("Failed to get access token");
    
    const data = await(res.json())
    const access_token = data.access_token;

    console.log(`ACCESS TOKEN RECEIVED: ${access_token}`)

    const res2 = await fetch(`${API}/getProfile`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data2 = await res2.json();

    console.log("PROFILE DATA RECEIVED:")
    console.log(data2)

    // window.location.href = data2.url;



}


function RequireAuth() {
    const [status, setStatus] = useState<string | null>(null);
    const handled = useRef(false);

    useEffect(() => {
        if (handled.current) return;
        handled.current = true;

        //verify the URL
        const { code, state, error } = getURLCodeAndState();
        if (!code) 
        {
            setStatus("No authorization code yet");
            return;
        }

        //remove the params so a refresh doesn't reuse the single-use code
        window.history.replaceState({}, "", window.location.pathname);

        if (error) {
        setStatus(`Spotify denied access: ${error}`);
        return;
        }

        if (state !== sessionStorage.getItem("state")) {
        setStatus("State mismatch, aborting");
        return;
        }

        console.log("CODE AND STATE:", code, state);
        sessionStorage.setItem("code", code);
        setStatus("Authorized, code received");
        getAccessToken();
    })

    return (
        <>
            <div className="row">
                <div className="col">
                <button
                    className="btn btn-primary btn-lg"
                    onClick={() => requestAuthorization().catch(console.error)}
                >
                    Request Authorization
                </button>
                {status && <p>{status}</p>}
                </div>
            </div>
        </>
    )
}

export default RequireAuth
