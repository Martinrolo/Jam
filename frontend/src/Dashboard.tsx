import { useEffect, useState } from "react"
import useAuth from "./Auth"
import Player from "./Player"
import Playlist from "./Playlist";
import './Song.css'

const API = '/api';

export default function Dashboard({ code }: { code: string }) {
    //get the accessToken to make requests
    const { accessToken, error } = useAuth(code);

    //error management
    if (error) return <p>Error: {error}</p>;
    if (!accessToken) return <p>Logging in...</p>;

    // else localStorage.setItem("accessToken", accessToken);
    //TODO: Store session cookie access token

    return (
        <>
            <h2>Welcome to dashboard</h2>

            <div>
                <Player accessToken={accessToken} trackUri={"spotify:track:4uLU6hMCjMI75M1A2tKUQC"} />
            </div>

            <div>
                <Playlist accessToken={accessToken}/>
            </div>
        </>
    )
};