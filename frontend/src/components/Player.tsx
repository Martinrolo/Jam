import { useState, useRef, useEffect, useMemo } from "react";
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
    const { songs } = usePlaylistSongs(playlistId);
    const { onTrackChange, onProgressChanged, onTogglePlay } = useSocketJamEvents();

    const [play, setPlay] = useState(false);
    const [readyKey, setReadyKey] = useState<string | null>(null);

    const lastTrackId = useRef<string | null>(null);
    const lastProgressSent = useRef(0);
    const readyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Derived values: no state or effect needed
    const uris = useMemo(() => songs.map((s) => s.uri), [songs]); // adjust if your song shape differs
    const playerKey = `${playlistId}:${uris.join(",")}`;
    const ready = readyKey === playerKey;

    // Clear pending timer on unmount
    useEffect(() => {
        return () => {
            if (readyTimer.current) clearTimeout(readyTimer.current);
        };
    }, []);

    useEffect(() => {
        console.log("uris changed", uris);
    }, [uris]);

    useEffect(() => {
        console.log("Player mounted");
        return () => console.log("Player unmounted");
    }, []);


    const handleCallback = (state: CallbackState) => {
        // Mark the player ready for this playlist, 1s after it connects
        if (
            (state.status === STATUS.READY || state.status === STATUS.RUNNING) &&
            readyKey !== playerKey &&
            !readyTimer.current
        ) {
            readyTimer.current = setTimeout(() => {
                setReadyKey(playerKey);
                readyTimer.current = null;
            }, 1000);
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

            case TYPE.PROGRESS: {
                // Throttle to once every 2 seconds (ref avoids extra re-renders)
                const now = Date.now();
                if (now - lastProgressSent.current > 2000) {
                    lastProgressSent.current = now;
                    onProgressChanged(state.progressMs);
                }
                break;
            }
        }

        if (state.status === STATUS.ERROR) {
            console.error(state.errorType, state.error);
        }
    };

    // Early return only AFTER all hooks
    if (!accessToken) return null;

    return (
        <>
            <SocketEvents setPlay={setPlay} />
            <SpotifyPlayer
                token={accessToken}
                uris={uris}
                play={ready && play}
                callback={handleCallback}
                initialVolume={50}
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