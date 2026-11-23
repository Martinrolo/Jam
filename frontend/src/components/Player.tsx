import { useState, useRef, useMemo, useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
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




const PROGRESS_THROTTLE_MS = 2000;
const RELOADS_KEY = "playerReloads";
let reloading = false;

// Reload for a fresh SDK device, at most twice in a row
function reloadOnce() {
    const count = Number(sessionStorage.getItem(RELOADS_KEY) ?? 0);
    if (reloading || count >= 2) return;
    reloading = true;
    sessionStorage.setItem(RELOADS_KEY, String(count + 1));
    setTimeout(() => window.location.reload(), 300); // let the pause reach the room first
}

export default function Player({ trackChanged }: PlayerProps) {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const { songs } = usePlaylistSongs(playlistId);
    const { onTrackChange, onProgressChanged, onTogglePlay } = socketEvents();

    const [play, setPlay] = useState(false);
    const lastTrackId = useRef<string | null>(null);
    const pressedTrackId = useRef("");
    const lastProgressSent = useRef(0);
    const lastRemoteAt = useRef(0);
    const onPlayFailed = useRef(() => {});

    // New array only when the URIs change, so play isn't re-issued
    const urisKey = songs.map((s) => s.uri).join(",");
    const uris = useMemo(() => (urisKey ? urisKey.split(",") : []), [urisKey]);

    // Plays from other users come through here, so we can tell them from our own
    const setPlayFromSocket: Dispatch<SetStateAction<boolean>> = (value) => {
        lastRemoteAt.current = Date.now();
        setPlay(value);
    };

    // Our play was rejected: if WE pressed it, tell the room to stop. Then get a fresh player.
    onPlayFailed.current = () => {
        if (Date.now() - lastRemoteAt.current > 2000) {
            setPlay(false);
            onTogglePlay(pressedTrackId.current, false);
        }
        reloadOnce();
    };

    // The library doesn't report a failed play, so watch for the 404 ourselves
    useEffect(() => {
        const originalFetch = window.fetch;
        window.fetch = async (input, init) => {
            const res = await originalFetch(input, init);
            const url = input instanceof Request ? input.url : String(input);
            if (res.status === 404 && url.includes("/v1/me/player/play")) onPlayFailed.current();
            return res;
        };
        return () => {
            window.fetch = originalFetch;
        };
    }, []);

    useEffect(() => {
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
        if (nav?.type === "reload") return; 

        const id = setTimeout(() => window.location.reload(), 300);
        return () => clearTimeout(id);
    }, []);

    const handleCallback = (state: CallbackState) => {
        if (state.status === STATUS.ERROR) return console.error(state.errorType, state.error);

        switch (state.type) {
            case TYPE.PLAYER:
                pressedTrackId.current = state.track.id;
                onTogglePlay(state.track.id, state.isPlaying);
                setPlay(state.isPlaying);
                break;

            case TYPE.TRACK:
                if (state.track.id && state.track.id !== lastTrackId.current) {
                    lastTrackId.current = state.track.id;
                    sessionStorage.removeItem(RELOADS_KEY);
                    trackChanged(state.track.id);
                    onTrackChange(state.track.id);
                }
                break;

            case TYPE.PROGRESS: {
                const now = Date.now();
                if (now - lastProgressSent.current > PROGRESS_THROTTLE_MS) {
                    lastProgressSent.current = now;
                    onProgressChanged(state.progressMs);
                }
                break;
            }
        }
    };

    if (!accessToken) return null;

    return (
        <>
            <SocketEvents setPlay={setPlayFromSocket} />
            <SpotifyPlayer
                token={accessToken}
                uris={uris}
                play={play}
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