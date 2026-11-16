import { useState } from "react"
import Song from "./Song";

import './Song.css'
import { moveItem } from "./misc/utils";
import { useSetPlaylistSongs as usePlaylistSongs } from "./hooks/useSetPlaylist";
import { useAccessToken } from "./contexts/AuthContext";
import { reorderPlaylist } from "./hooks/useReorderPlaylist";
import { clearPlaylist } from "./hooks/useClearPlaylist";


export default function Playlist()
{
    const accessToken = useAccessToken();
    
    //Playlist states (hook to get songs)
    const { songs, setSongs, loading, error, refresh } = usePlaylistSongs(accessToken);
    const [oldDragIndex, setOldDragIndex] = useState<number>(-1);
    const [startDragIndex, setStartDragIndex] = useState<number>(-1);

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
        reorderPlaylist(accessToken, startDragIndex, finalDragIndex);
        setOldDragIndex(-1)
    }

    const handleClear = async () => {
        console.log("HANDLE CLEAR")

        console.log("SONGS")
        console.log(songs)

        //save songs, set it to empty array
        const previous = songs;
        setSongs([]);   

        try {
            //clear playlist in the API
            await clearPlaylist(accessToken, songs);
        } catch {
            setSongs(previous);           
        }
    };

    //error/state handling
    if (loading) return <p>Loading…</p>;
    if (error) return <p role="alert">{error}</p>;

    return(
        <>
            <button onClick={handleClear} type="button" className="btn btn-remove">Clear playlist</button>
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