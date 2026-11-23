import { useState, useRef, useMemo, useEffect } from "react";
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

/**
 * The SDK fires READY locally before Spotify's REST API knows the device.
 * Any /me/player call made in that window returns 404 "Device not found".
 * Poll the device list until our device appears (or give up after ~10s).
 */
async function waitForDevice(
    deviceId: string,
    getToken: () => string | null | undefined,
    signal: AbortSignal
): Promise<"found" | "unauthorized" | "timeout" | "aborted"> {
    let lastSeen: unknown = null;
    for (let attempt = 0; attempt < 10; attempt++) {
        if (signal.aborted) return "aborted";
        try {
            const res = await fetch("https://api.spotify.com/v1/me/player/devices", {
                headers: { Authorization: `Bearer ${getToken()}` },
                signal,
            });
            if (res.status === 401) return "unauthorized"; // expired/invalid token
            if (res.ok) {
                const data = await res.json();
                lastSeen = data.devices?.map((d: { id: string; name: string; type: string }) => ({
                    id: d.id,
                    name: d.name,
                    type: d.type,
                }));
                if (data.devices?.some((d: { id: string }) => d.id === deviceId)) return "found";
            }
        } catch {
            if (signal.aborted) return "aborted";
        }
        await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
    }
    console.warn("Our SDK device id:", deviceId, "| Spotify's device list:", lastSeen);
    return "timeout";
}

/**
 * Make our browser device the active one (play: false = don't start music).
 * Done only after the device is confirmed in the device list, retrying on 404.
 */
async function activateDevice(
    deviceId: string,
    getToken: () => string | null | undefined,
    signal: AbortSignal
): Promise<void> {
    for (let attempt = 0; attempt < 5; attempt++) {
        if (signal.aborted) return;
        try {
            const res = await fetch("https://api.spotify.com/v1/me/player", {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${getToken()}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ device_ids: [deviceId], play: false }),
                signal,
            });
            if (res.ok || res.status !== 404) return;
        } catch {
            if (signal.aborted) return;
        }
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
}

export default function Player({ trackChanged }: PlayerProps) {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const { songs } = usePlaylistSongs(playlistId);
    const { onTrackChange, onProgressChanged, onTogglePlay } = socketEvents();

    const [play, setPlay] = useState(false);
    const [deviceId, setDeviceId] = useState<string | null>(null); // from SDK READY
    const [registered, setRegistered] = useState(false); // Spotify's API sees it

    const lastTrackId = useRef<string | null>(null);
    const lastProgressSent = useRef(0);
    const tokenRef = useRef(accessToken);
    tokenRef.current = accessToken;

    // Only produce a new array when the actual URIs change, not on every
    // refetch/re-render, so the library doesn't re-issue play for same content.
    const urisKey = songs.map((s) => s.uri).join(",");
    const uris = useMemo(() => (urisKey ? urisKey.split(",") : []), [urisKey]);

    // After READY, wait until Spotify's backend knows the device
    useEffect(() => {
        if (!deviceId) return;
        setRegistered(false);
        const controller = new AbortController();
        (async () => {
            const getToken = () => tokenRef.current;
            const result = await waitForDevice(deviceId, getToken, controller.signal);
            if (result === "aborted") return;
            if (result === "unauthorized") {
                // Don't open the gate: every Spotify call would fail anyway.
                console.error("Spotify rejected the access token (401). Refresh or re-login.");
                return;
            }
            if (result === "timeout") {
                console.warn("Device never appeared in Spotify's device list; continuing anyway.");
            } else {
                await activateDevice(deviceId, getToken, controller.signal);
            }
            if (!controller.signal.aborted) setRegistered(true);
        })();
        return () => controller.abort();
    }, [deviceId]);

    const handleCallback = (state: CallbackState) => {
        if (state.status === STATUS.ERROR) {
            console.error("Spotify player error:", state.errorType, state.error);
            return;
        }

        if (state.status === STATUS.READY && state.deviceId) {
            setDeviceId(state.deviceId); // no-op if unchanged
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
                const now = Date.now();
                if (now - lastProgressSent.current > PROGRESS_THROTTLE_MS) {
                    lastProgressSent.current = now;
                    onProgressChanged(state.progressMs);
                }
                break;
            }
        }
    };

    // Early return only AFTER all hooks
    if (!accessToken) return null;

    return (
        <>
            <SocketEvents setPlay={setPlay} />
            <SpotifyPlayer
                token={accessToken}
                // Hold uris and play back until the device is registered,
                // so the library never fires its PUT too early.
                uris={registered ? uris : []}
                play={registered && play && uris.length > 0}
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