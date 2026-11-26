import { useMutation, useQuery } from "@tanstack/react-query";
import { API } from "../misc/constants";
import { useAccessToken } from "../contexts/AuthContext";
import type { PlaybackState } from "../misc/types";

export function useTrackChange() {
    const accessToken = useAccessToken();

    return useMutation({
        mutationFn: async ({ trackId, uris }: { trackId: string; uris: string[] }) => {
            const res = await fetch(`${API}/trackChange`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, trackId, uris }),
            });
            if (!res.ok) throw new Error("Failed to change song");
        },
    });
}

export function useProgressChange() {
    const accessToken = useAccessToken();

    return useMutation({
        mutationFn: async (timestampMs: number) => {
            const res = await fetch(`${API}/progressChange`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, timestampMs }),
            });
            if (!res.ok) throw new Error("Failed to change progress");
        },
    });
}


interface SetPlaybackVars {
    playbackData: PlaybackState;
    deviceId: string;
}

//TODO
export function useSetPlayback() {
    const accessToken = useAccessToken();

    //TODO: Maybe needs device ID?

    return useMutation({
        mutationFn: async ({ playbackData, deviceId } : SetPlaybackVars) => {
            const res = await fetch(`${API}/setPlayback`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playbackData, deviceId }),
            });
            if (!res.ok) throw new Error("Failed to change progress");
        },
    });
}

export async function fetchPlayback(accessToken: string): Promise<PlaybackState | null> {
    const res = await fetch(`${API}/playback`, {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.status === 204) return null; // nothing playing
    if (!res.ok) throw new Error("Server error");
    return res.json();
}

export function useGetPlayback() {
    const accessToken = useAccessToken();
    return useQuery({
        queryKey: ["playback"],
        queryFn: () => fetchPlayback(accessToken!),
        enabled: !!accessToken,
        refetchInterval: 5000,
    }).data;
}
