import { useState } from "react"
import Song from "./Song";

import './Song.css'
import { moveItem } from "./misc/utils";
import { usePlayListSongs } from "./hooks/usePlaylistSongs";
import { useAccessToken } from "./contexts/AuthContext";


export default function Playlist()
{
    const accessToken = useAccessToken();
    
    //Playlist states (hook to get songs)
    const { songs, setSongs, loading, error } = usePlayListSongs(accessToken);
    const [oldDragIndex, setOldDragIndex] = useState<number | null>(null);

    //Dragging songs
    const handleDragEnter = (newDragIndex: number) => {
        if (oldDragIndex === null || oldDragIndex === newDragIndex) return;

        //Reorder songs, set the item's new index
        setSongs((prev) => moveItem(prev, oldDragIndex, newDragIndex));
        setOldDragIndex(newDragIndex); 


        //TODO: If index changed, call API to change order of playlist
    };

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
                        onDragStart={setOldDragIndex}
                        onDragEnter={handleDragEnter}
                        onDragEnd={() => setOldDragIndex(null)}
                    />
                ))}
            </div>
        </>
    )
}