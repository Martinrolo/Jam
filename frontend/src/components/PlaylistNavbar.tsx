import { Button } from "react-bootstrap";
import { Check2, Link45deg } from "react-bootstrap-icons";
import { useJamContext } from "../contexts/JamContext";
import { useState } from "react";
import type { Track } from "../misc/types";
import { useClearPlaylist } from "../hooks/usePlaylistContents";

interface PlaylistProps {
    songs: Track[];
}

export default function PlaylistNavbar({ songs }: PlaylistProps)
{
    const { playlistId } = useJamContext();
    const [copied, setCopied] = useState(false);
    const { mutate: clearPlaylist } = useClearPlaylist();

    const handleClear = () => {
        clearPlaylist(songs);
    }

    const handleCopyLink = async () => {
        if (!navigator.clipboard) {
            return;
        }

        try {
            await navigator.clipboard.writeText(playlistId ? playlistId : "");
            setCopied(true)
            setTimeout(() => setCopied(false), 1000);
        } catch {
            return;
        }
    };

    return(
    <div className="playlist-navbar">
        <Button className="btn-danger clear-playlist"
            onClick={handleClear} variant="outline-danger">
            Clear
        </Button>

        <p className="playlist-id-row">
            <span className="playlist-id-label">Playlist ID:</span>
            <span className="playlist-id-value" title={playlistId ?? ""}>{playlistId}</span>
            <Button
                variant="link"
                className="p-0 align-baseline copy-button"
                onClick={handleCopyLink}
                aria-label="Copy playlist ID"
            >
                {copied ? <Check2 size={22} color="green" /> : <Link45deg size={22} />}
            </Button>
        </p>
    </div>
    )
};