import { useEffect, useState } from "react"
import useAuth from "./Auth"
import Player from "./Player"
import Playlist from "./Playlist";
import './Song.css'
import Search from "./Search";

const API = '/api';

export default function Dashboard({ code }: { code: string }) {
    //get the accessToken to make requests
    const { accessToken : freshToken, error } = useAuth(code);

    const [accessToken, setAccessToken] = useState<string | null>(
        () => localStorage.getItem("accessToken")
    );

    //logout (remove token)
    const logout = () => {
        localStorage.removeItem("accessToken");
        setAccessToken(null);
        window.location.href = "/"
    };

    //save new token
    useEffect(() => {
        if (freshToken) {
            localStorage.setItem("accessToken", freshToken);
            setAccessToken(freshToken);
        }
    }, [freshToken]);

    //error management
    if (error) return <p>Error: {error}</p>;
    if (!accessToken) return <p>Logging in...</p>;

    return (
        <>
            <h2>Welcome to dashboard</h2>
            <button onClick={logout}>Log out</button>
            <div>
                <Search accessToken={accessToken}/>
            </div>

            <div>
                <Player accessToken={accessToken} trackUri={"spotify:track:4uLU6hMCjMI75M1A2tKUQC"} />
            </div>

            <div>
                <Playlist accessToken={accessToken}/>
            </div>
        </>
    )
};