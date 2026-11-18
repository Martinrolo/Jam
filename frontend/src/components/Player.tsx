import { useState, useEffect } from "react";
import SpotifyPlayer from "react-spotify-web-playback"
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";

interface PlayerProps {
    trackUri: string,
    onTrackChange: (id: string) => void;
}

export default function Player({ trackUri , onTrackChange} : PlayerProps)
{
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const [play, setPlay] = useState(false);

    useEffect(() => {
        if (trackUri) setPlay(true);
    }, [trackUri]);

    
    if (!accessToken) return null

    return (
        <SpotifyPlayer
            token={accessToken}
            showSaveIcon
            initialVolume={50}
            callback={state => {
                if (!state.isPlaying) setPlay(false);
                onTrackChange(state.track.id);
            }}
            play={play}
            uris={[`spotify:playlist:${playlistId}`]}
            styles={{
                bgColor: "#181818",      
                color: "#b3b3b3",         
                activeColor: "#1db954",     
                trackNameColor: "#ffffff",
                trackArtistColor: "#b3b3b3",
                sliderColor: "#1db954",    
                sliderTrackColor: "#535353",
                sliderHandleColor: "#ffffff",
                loaderColor: "#1db954",
                errorColor: "#ff4d4d",
                height: 80,
            }}
        />
    )
}