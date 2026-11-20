import { Button } from "react-bootstrap";
import { Check2, Link45deg } from "react-bootstrap-icons";
import { useJamContext } from "../contexts/JamContext";
import { useState } from "react";

export default function PlaylistNavbar()
{
    const { playlistId } = useJamContext();
    const [copied, setCopied] = useState(false);
    
    // const handleClear = async () => {
    //     //Removing songs and refresh list
    //     try {
    //         //clear playlist in the API
    //         await clearPlaylist(accessToken, playlistId, songs);
    //         refresh();
    //     } catch(err) {
    //         console.log("REMOVAL SONG ERROR");  
    //         console.log(err);      

    //     }
    // };

    const handleCopyLink = async () => {
        if (!navigator.clipboard) {
            return;
        }

        try {
            await navigator.clipboard.writeText(playlistId ? playlistId : "");
            setCopied(true)
        } catch {
            return;
        }
    };

    return(
        <>
            <div className="playlist-navbar">   
                {/* <Button className="btn-danger clear-playlist" onClick={handleClear} variant="outline-danger">Clear playlist</Button> */}
                <p>
                    <span>Playlist ID:</span> {playlistId}
                    <Button
                        variant="link"
                        className="p-0 align-baseline copy-button"
                        onClick={handleCopyLink}
                        aria-label="Copy playlist link"
                    >
                        {copied ? <Check2 size={22} color="green" /> 
                        : <Link45deg size={22} />}
                    </Button>
                </p>
            </div>
        </>
    )
};