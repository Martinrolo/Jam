import { useState, useEffect, useRef } from "react";
import SpotifyPlayer, { TYPE, STATUS } from "react-spotify-web-playback";
import type { CallbackState } from "react-spotify-web-playback";

import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { useJamActions } from "../scripts/jamActions";

interface PlayerProps {
    trackUri: string;
    trackChanged: (id: string) => void;
}

export default function Player({ trackUri, trackChanged }: PlayerProps) {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const [play, setPlay] = useState(false);
    const lastTrackId = useRef<string | null>(null);

    const { onTrackChange, onProgress, onTogglePlay } = useJamActions();

    useEffect(() => {
        if (trackUri) setPlay(true);
    }, [trackUri]);

    if (!accessToken) return null;

    const handleCallback = (state: CallbackState) => {
        console.log(state);

        switch (state.type) {
            case TYPE.PLAYER:
                onTogglePlay(state.isPlaying)
                setPlay(state.isPlaying);
                break;
            case TYPE.STATUS:  

                break;

            case TYPE.TRACK:
                if (state.track.id && state.track.id !== lastTrackId.current) {
                    lastTrackId.current = state.track.id;
                    trackChanged(state.track.id);
                    onTrackChange(state.track.id);
                }
                break;

            case TYPE.PROGRESS:
                onProgress(state.progressMs);
                break;
        }

        if (state.status === STATUS.ERROR) {
            console.error(state.errorType, state.error);
        }
    }; 

    return (
        <SpotifyPlayer
            token={accessToken}
            showSaveIcon
            initialVolume={50}
            callback={handleCallback}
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
    );
}