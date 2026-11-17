import { API } from "../misc/constants";

export async function reorderPlaylist(
    accessToken : string, 
    playlistId: string | null, 
    rangeStart : number, 
    insertBefore: number)
{
    try {
        const res = await fetch(`${API}/reorderPlaylist`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                accessToken,
                playlistId,
                rangeStart,
                insertBefore 
            }),
        });
        res.json();

    } catch (err) {
        throw new Error("Reordering playlist error");
    }
}