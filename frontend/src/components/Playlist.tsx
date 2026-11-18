import { useState } from "react"
import Song from "./Song";
import { API } from '../misc/constants';
import { moveItem } from "../misc/utils";
import { useAccessToken } from "../contexts/AuthContext";
import { reorderPlaylist } from "../hooks/useReorderPlaylist";
import { clearPlaylist } from "../hooks/useClearPlaylist";
import type { Track } from "../misc/types";
import { Button } from "react-bootstrap";
import { useJamContext } from "../contexts/JamContext";


interface PlaylistProps {
    songs: Track[],
    setSongs: React.Dispatch<React.SetStateAction<Track[]>>,
    loading: boolean,
    error: string | null,
    currentTrackId: string,
    refresh: () => void | Promise<void>
}

export default function Playlist({
    songs,
    setSongs,
    loading,
    error,
    currentTrackId,
    refresh
}: PlaylistProps)
{
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();

    //Hooks for song reordering
    const [oldDragIndex, setOldDragIndex] = useState<number>(-1);
    const [startDragIndex, setStartDragIndex] = useState<number>(-1);



    //TODO: Remove all handlers to put in a custm hook
    const handleDragStart = (index: number) => {
        setStartDragIndex(index);
        setOldDragIndex(index);
    }

    //Dragging songs
    const handleDragEnter = (newDragIndex: number) => {
        if (oldDragIndex === -1 || oldDragIndex === newDragIndex) return;

        //Reorder playlist UI, set the item's new index
        setSongs((prev) => moveItem(prev, oldDragIndex, newDragIndex));
        setOldDragIndex(newDragIndex); 
    };

    const handleDragEnd = () => {
        //set the final drag index
        let finalDragIndex = 0;
        if(startDragIndex < oldDragIndex) finalDragIndex = oldDragIndex + 1;
        else finalDragIndex = oldDragIndex

        //reorder the playlist
        reorderPlaylist(accessToken, playlistId, startDragIndex, finalDragIndex);
        setOldDragIndex(-1)
    }

    const handleClear = async () => {
        //Removing songs and refresh list
        try {
            //clear playlist in the API
            await clearPlaylist(accessToken, playlistId, songs);
            refresh();
        } catch(err) {
            console.log("REMOVAL SONG ERROR");  
            console.log(err);      

        }
    };

    const handleRemove = async (trackId: string) => {
        //TODO: Custom hook for song removal
        console.log("REMOVE SONG " + trackId)

        try {
            const res = await fetch(`${API}/deleteSong`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    accessToken,
                    playlistId,
                    trackId,
                }),
            });

            if (!res.ok) throw new Error("Failed to remove song");
            refresh();

        } catch (err) {
            console.log("REMOVAL SONG ERROR");
        }
    }

    //error/state handling
    if (loading) return <p>Loading…</p>;
    if (error) return <p role="alert">{error}</p>;

    return(
        <>
            <Button className="btn-danger clear-playlist" onClick={handleClear} variant="outline-danger">Clear playlist</Button>
            <div className="playlist">
                {songs.map((track, index) => (
                    <Song
                        key={track.id}
                        track={track}
                        index={index}
                        isDragged={oldDragIndex === index}
                        isCurrent={track.id === currentTrackId}
                        onDragStart={handleDragStart}
                        onDragEnter={handleDragEnter}
                        onDragEnd={handleDragEnd}
                        onRemove={handleRemove}
                    />
                ))}
            </div>
        </>
    )
}