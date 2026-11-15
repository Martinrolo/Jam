import { useState } from "react"
import Song from "./Song";

import './Song.css'
import { moveItem } from "./misc/utils";
import { usePlayListSongs as usePlaylistSongs } from "./hooks/usePlaylistSongs";
import { useAccessToken } from "./contexts/AuthContext";
import { reorderPlaylist } from "./hooks/useReorderPlaylist";


export default function Playlist()
{
    const accessToken = useAccessToken();
    
    //Playlist states (hook to get songs)
    const { songs, setSongs, loading, error } = usePlaylistSongs(accessToken);
    const [oldDragIndex, setOldDragIndex] = useState<number | null>(null);
    const [startDragIndex, setStartDragIndex] = useState<number>(0);

    const handleDragStart = (index: number) => {
        setStartDragIndex(index);
        setOldDragIndex(index);
    }

    //Dragging songs
    const handleDragEnter = (newDragIndex: number) => {
        if (oldDragIndex === null || oldDragIndex === newDragIndex) return;

        //Reorder playlist UI, set the item's new index
        setSongs((prev) => moveItem(prev, oldDragIndex, newDragIndex));
        setOldDragIndex(newDragIndex); 
    };


    const handleDragEnd = () => {
        //set the final drag index
        let finalDragIndex;
        if(startDragIndex < oldDragIndex) finalDragIndex = oldDragIndex + 1;
        else finalDragIndex = oldDragIndex

        //reorder the playlist
        reorderPlaylist(accessToken, startDragIndex, finalDragIndex);
        setOldDragIndex(null)
    }

    //error/state handling
    if (loading) return <p>Loading…</p>;
    if (error) return <p role="alert">{error}</p>;

    return(
        <>
            <div className="playlist">
                {songs.map((track, index) => (
                    <Song
                        key={track.id}
                        track={track}
                        index={index}
                        isDragged={oldDragIndex === index}
                        onDragStart={handleDragStart}
                        onDragEnter={handleDragEnter}
                        onDragEnd={handleDragEnd}
                    />
                ))}
            </div>
        </>
    )
}