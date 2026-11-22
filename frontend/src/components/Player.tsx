import { useState, useRef, useEffect } from "react";
import SpotifyPlayer, { TYPE, STATUS } from "react-spotify-web-playback";
import type { CallbackState } from "react-spotify-web-playback";
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { useSocketJamEvents } from "../hooks/useSocketJamEvents";
import { usePlaylistSongs } from "../hooks/useSetPlaylist";
import { SocketEvents } from "./SocketEvents";

interface PlayerProps {
    trackChanged: (id: string) => void;
}

export default function Player({ trackChanged }: PlayerProps) {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const [play, setPlay] = useState(false);

    //Set songs in player, determine if it is ready (only when player key is same as readykey)
    const { songs } = usePlaylistSongs(playlistId);
    const playerKey = `${playlistId}:${songs.map((s) => s.uri).join(",")}`;
    const [readyKey, setReadyKey] = useState<string | null>(null);
    const ready = readyKey === playerKey;
    const readyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [canChangeProgress, setCanChangeProgress] = useState(true);
    const lastTrackId = useRef<string | null>(null);
    
    const { onTrackChange, onProgressChanged, onTogglePlay } = useSocketJamEvents();


    if (!accessToken) return null;

    useEffect(() => {
    return () => {
        if (readyTimer.current) clearTimeout(readyTimer.current);
    };
}, []);

    const handleCallback = (state: CallbackState) => {
        console.log(state);

        if (state.status === STATUS.READY || state.status === STATUS.RUNNING) {
            if (readyKey !== playerKey && !readyTimer.current) {
                const keyToSet = playerKey;
                //Set key same as player key after 1 second so that the player is ready
                readyTimer.current = setTimeout(() => {
                    setReadyKey(keyToSet);
                    readyTimer.current = null;
                }, 1000); 
            }
        }

        switch (state.type) {
            case TYPE.PLAYER:
                onTogglePlay(state.track.id, state.isPlaying);
                setPlay(state.isPlaying);
                break;

            case TYPE.TRACK:
                if (state.track.id && state.track.id !== lastTrackId.current) {
                    lastTrackId.current = state.track.id;
                    trackChanged(state.track.id);
                    onTrackChange(state.track.id);
                }
                break;

            case TYPE.PROGRESS:
                if (canChangeProgress) {
                    onProgressChanged(state.progressMs);
                    setCanChangeProgress(false);
                    setTimeout(() => setCanChangeProgress(true), 2000);
                }
                break;
        }

        if (state.status === STATUS.ERROR) {
            console.error(state.errorType, state.error);
        }
    };

    return (
        <>
            <SocketEvents setPlay={setPlay}/>
            <SpotifyPlayer
                token={accessToken}
                showSaveIcon
                initialVolume={50}
                callback={handleCallback}
                play={ready && play}
                uris={[`spotify:playlist:${playlistId}`] }
                styles={{
                    bgColor: "#181818",
                    color: "#b3b3b3",
                    activeColor: "#1db954",
                    trackNameColor: "#ffffff",
                    trackArtistColor: "#b3b3b3",
                    sliderColor: "#1db954",
                    sliderTrackColor: "#535353",
                    sliderHandleColor: "#ffffff",
                    loaderColor: "#1db954",
                    errorColor: "#ff4d4d",
                    height: 80,
                }}
            />
        </>
    );
}