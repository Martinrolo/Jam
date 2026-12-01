import { useState, useRef, useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import SpotifyPlayer, { TYPE, STATUS } from "react-spotify-web-playback";
import type { CallbackState } from "react-spotify-web-playback";
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { socketEvents } from "../socket/useSocketJamEvents";
import { usePlaylistSongs } from "../hooks/useSetPlaylist";
import { SocketEvents } from "./SocketEvents";
import { getSocket } from "../socket/socket";

interface PlayerProps {
    trackChanged: (id: string) => void;
}

const PROGRESS_THROTTLE_MS = 2000;
const RELOADS_KEY = "playerReloads";

export default function Player({ trackChanged }: PlayerProps) {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const { songs } = usePlaylistSongs(playlistId);
    const { onTrackChange, onProgressChanged, onTogglePlay } = socketEvents();

    const [deviceId, setDeviceId] = useState("");
    const [play, setPlay] = useState(false);

    const currentTrackId = useRef<string | null>(null);
    const currentUri = useRef("");
    const progressMs = useRef(0);
    const progressAt = useRef(0);  
    const isPlaying = useRef(false);


    const lastProgressSent = useRef(0);
    const lastRemoteAt = useRef(0);
    const joined = useRef(false);
    const firstSongsRun = useRef(true);

    const getCurrentProgress = () =>
    isPlaying.current
        ? progressMs.current + (Date.now() - progressAt.current)
        : progressMs.current;

    // Plays from other users go through here so we can tell them from our own
    const setPlayFromSocket: Dispatch<SetStateAction<boolean>> = (value) => {
        lastRemoteAt.current = Date.now();
        setPlay(value);
    };

    // Always points at the latest version, so the fetch patch below never goes stale
    const onPlayFailed = useRef(() => {});
    onPlayFailed.current = () => {
        if (Date.now() - lastRemoteAt.current > 2000) {
            setPlay(false);
            onTogglePlay(currentTrackId.current ?? "", false);
        }
        const count = Number(sessionStorage.getItem(RELOADS_KEY) ?? 0);
        if (count < 2) {
            sessionStorage.setItem(RELOADS_KEY, String(count + 1));
            setTimeout(() => window.location.reload(), 300);
        }
    };

    // Join the room and ask for current playback, once per page load
    useEffect(() => {
        if (joined.current || !playlistId || !deviceId) return;
        joined.current = true;
        const socket = getSocket();
        socket.emit("playlistJoin", playlistId);
        socket.emit("queryPlayback", playlistId);
    }, [deviceId, playlistId]);

    // Playlist changed: re-issue play at the same track/position so the player sees the new song
    useEffect(() => {
        if (firstSongsRun.current) {
            firstSongsRun.current = false;
            return;
        }
        if (!play || !deviceId || !currentUri.current) return;

        console.log("NEW SONGS:")
        console.log(songs)

        const id = setTimeout(() => {
            fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
                body: JSON.stringify({
                    context_uri: `spotify:playlist:${playlistId}`,
                    offset: { uri: currentUri.current },
                    position_ms: Math.round(getCurrentProgress()),
                }),
            });
        }, 1000);
        return () => clearTimeout(id);
    }, [songs]);

    // The library doesn't report a failed play, so watch for the 404 ourselves
    useEffect(() => {
        const originalFetch = window.fetch;

        window.fetch = async (input, init) => {
            const url =
                input instanceof Request ? input.url :
                input instanceof URL ? input.href :
                String(input);
            const isPlay = url.includes("/setPlayback");

            try {
                const res = await originalFetch(input, init);

                if (isPlay && !res.ok) {
                    console.log("PLAYBACK FAILED", res.status);
                    onPlayFailed.current();
                }

                return res;
            } catch (err) {
                if (isPlay) {
                    console.log("PLAYBACK FAILED (network)", err);
                    onPlayFailed.current();
                }
                throw err;
            }
        };

        return () => {
            window.fetch = originalFetch;
        };
    }, []);

    // Reload once on first visit for a fresh SDK device (skip if this already is a reload)
    useEffect(() => {
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
        if (nav?.type === "reload") return;
        const id = setTimeout(() => window.location.reload(), 300);
        return () => clearTimeout(id);
    }, []);

    const handleCallback = (state: CallbackState) => {

        //TODO: En cas d'erreur, refresh


        if (state.status === STATUS.ERROR) return console.error(state.errorType, state.error);
        if (state.deviceId) setDeviceId(state.deviceId);

        progressMs.current = state.progressMs;
        progressAt.current = Date.now();
        isPlaying.current = state.isPlaying;

        switch (state.type) {
            case TYPE.PLAYER:
                onTogglePlay(state.track.id, state.isPlaying);
                setPlay(state.isPlaying);
                break;

            case TYPE.TRACK:
                currentUri.current = state.track.uri;
                if (state.track.id && state.track.id !== currentTrackId.current) {
                    currentTrackId.current = state.track.id;
                    sessionStorage.removeItem(RELOADS_KEY);
                    trackChanged(state.track.id);
                    onTrackChange(state.track.id);
                }
                break;

            case TYPE.PROGRESS: {
                progressMs.current = state.progressMs;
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
            <SocketEvents
                setPlay={setPlayFromSocket}
                deviceId={deviceId}
                currentTrackId={currentTrackId}
            />
            <SpotifyPlayer
                token={accessToken}
                uris={playlistId ? `spotify:playlist:${playlistId}` : []}
                play={play}
                callback={handleCallback}
                initialVolume={10}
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