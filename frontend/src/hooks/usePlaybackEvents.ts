import { useMutation } from "@tanstack/react-query";
import { API } from "../misc/constants";
import { useAccessToken } from "../contexts/AuthContext";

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