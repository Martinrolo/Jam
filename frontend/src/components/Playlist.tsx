import { useState } from "react";
import Song from "./Song";
import { moveItem } from "../misc/utils";
import { User, type Track } from "../misc/types";
import PlaylistNavbar from "./PlaylistNavbar";
import { useRemoveSong } from "../hooks/useRemoveSong";
import { useReorderPlaylist } from "../hooks/useReorderPlaylist";
import { useJamContext } from "../contexts/JamContext";

interface PlaylistProps {
    songs: Track[];
    loading: boolean;
    error: string | null;
    currentTrackId: string;
}

export default function Playlist({ songs, loading, error, currentTrackId }: PlaylistProps) {
    const { mutate: removeSong } = useRemoveSong();
    const { mutate: reorder } = useReorderPlaylist();
    const { userType } = useJamContext();

    // Local copy of the list, only used while dragging (null = show the server data)
    const [dragSongs, setDragSongs] = useState<Track[] | null>(null);
    const [startIndex, setStartIndex] = useState(-1);
    const [currentIndex, setCurrentIndex] = useState(-1);

    const displayedSongs = dragSongs ?? songs;

    const handleDragStart = (index: number) => {
        setDragSongs(songs);
        setStartIndex(index);
        setCurrentIndex(index);
    };

    const handleDragEnter = (newIndex: number) => {
        if (currentIndex === -1 || currentIndex === newIndex) return;
        setDragSongs((prev) => (prev ? moveItem(prev, currentIndex, newIndex) : prev));
        setCurrentIndex(newIndex);
    };

    const handleDragEnd = () => {
        if (startIndex !== currentIndex) {
            const insertBefore = startIndex < currentIndex ? currentIndex + 1 : currentIndex;
            // keep the local order on screen until the server data has been refetched
            reorder(
                { rangeStart: startIndex, insertBefore },
                { onSettled: () => setDragSongs(null) }
            );
        } else {
            setDragSongs(null);
        }
        setStartIndex(-1);
        setCurrentIndex(-1);
    };

    if (loading) return <p>Loading…</p>;
    if (error) return <p role="alert">{error}</p>;

    return (
        <>

            {/* //TODO: Only show navbar if it is the host */}
            { userType === User.Host ? (
                <PlaylistNavbar songs={songs}/>
            ) : (
                <></>
            )}


            <div className="playlist">
                {displayedSongs.map((track, index) => (
                    <Song
                        key={track.id}
                        track={track}
                        index={index}
                        isDragged={currentIndex === index}
                        isCurrent={track.id === currentTrackId}
                        onDragStart={handleDragStart}
                        onDragEnter={handleDragEnter}
                        onDragEnd={handleDragEnd}
                        onRemove={removeSong}
                    />
                ))}
            </div>
        </>
    );
}