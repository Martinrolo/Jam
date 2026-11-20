import { useState, useRef, useEffect } from "react";
import SpotifyPlayer, { TYPE, STATUS } from "react-spotify-web-playback";
import type { CallbackState } from "react-spotify-web-playback";

import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { useJamActions } from "../scripts/jamActions";
import { getSocket } from "../socket/socket";

interface PlayerProps {
    trackChanged: (id: string) => void;
}

export default function Player({ trackChanged }: PlayerProps) {
    const accessToken = useAccessToken();
    const { playlistId, userType } = useJamContext();
    const [play, setPlay] = useState(false);
    const [uri, setUri] = useState<string[]>([]);
    const lastTrackId = useRef<string | null>(null);

    const { onTrackChange, onProgressChanged: onProgress, onTogglePlay } = useJamActions();

    if (!accessToken) return null;

    const handleCallback = (state: CallbackState) => {
        console.log(state);

        switch (state.type) {
            case TYPE.PLAYER:
                onTogglePlay(state.track.id, state.isPlaying)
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

    //Set playlist in player ONLY for the host
    // const uris = userType === User.Host 
    //     ? [`spotify:playlist:${playlistId}`] 
    //     : uri;

    const uris = [`spotify:playlist:${playlistId}`] 

    console.log(uris)
    console.log("USERTYPE:")
    console.log(userType)

    useEffect(() => {
        const socket = getSocket();

        const onRemoteToggle = (track: string, isPlaying: boolean) => {
            console.log("EVENT RECEIVED: TOGGLE PLAY")
            console.log(track)
            console.log(isPlaying)

            setPlay(isPlaying);
        };

        const onRemoteProgressChanged = async (timestampMs: number) => {
            console.log("EVENT RECEIVED: PROGRESS CHANGED")
            console.log(timestampMs)

            const response = await fetch(
                `https://api.spotify.com/v1/me/player/seek?position_ms=${Math.round(timestampMs)}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(response)
        };

        socket.on("togglePlay", onRemoteToggle);
        socket.on("progressChanged", onRemoteProgressChanged);

        return () => {
            socket.off("togglePlay", onRemoteToggle);

        };
    }, []);

    return (
        <SpotifyPlayer
            token={accessToken}
            showSaveIcon
            initialVolume={50}
            callback={handleCallback}
            play={play}
            uris={uris}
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