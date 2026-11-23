import { useState, useRef, useEffect, useMemo } from "react";
import SpotifyPlayer, { TYPE, STATUS } from "react-spotify-web-playback";
import type { CallbackState } from "react-spotify-web-playback";
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { socketEvents } from "../socket/useSocketJamEvents";
import { usePlaylistSongs } from "../hooks/useSetPlaylist";
import { SocketEvents } from "./SocketEvents";

interface PlayerProps {
    trackChanged: (id: string) => void;
}

export default function Player({ trackChanged }: PlayerProps) {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const { songs } = usePlaylistSongs(playlistId);
    const { onTrackChange, onProgressChanged, onTogglePlay } = socketEvents();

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


    const transferredFor = useRef<string | null>(null);

    const handleCallback = (state: CallbackState) => {
    if (state.status === STATUS.READY && state.deviceId && transferredFor.current !== state.deviceId) {
        transferredFor.current = state.deviceId;
        const headers = { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" };

        // 1. Does Spotify see this device at all?
        fetch("https://api.spotify.com/v1/me/player/devices", { headers })
            .then((r) => r.json())
            .then((d) => console.log("devices:", d.devices?.map((x: any) => x.id), "mine:", state.deviceId));

        // 2. Transfer playback to it (this is also the usual fix)
        fetch("https://api.spotify.com/v1/me/player", {
            method: "PUT",
            headers,
            body: JSON.stringify({ device_ids: [state.deviceId], play: false }),
        }).then(async (r) => console.log("transfer:", r.status, await r.text()));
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