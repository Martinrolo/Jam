import { useState, useRef, useEffect } from "react";
import SpotifyPlayer, { TYPE, STATUS } from "react-spotify-web-playback";
import type { CallbackState } from "react-spotify-web-playback";
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { useSocketJamEvents } from "../hooks/useSocketJamEvents";
import { getSocket } from "../socket/socket";
import { playlistKey } from "../hooks/useSetPlaylist";
import { useQueryClient } from "@tanstack/react-query";
import { useProgressChange, useTrackChange } from "../hooks/usePlaybackEvents";

interface PlayerProps {
    trackChanged: (id: string) => void;
}

export default function Player({ trackChanged }: PlayerProps) {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const [play, setPlay] = useState(false);
    const [canChangeProgress, setCanChangeProgress] = useState(true);
    const lastTrackId = useRef<string | null>(null);
    const queryClient = useQueryClient();
    

    const { onTrackChange, onProgressChanged, onTogglePlay } = useSocketJamEvents();
    const { mutate: changeTrack } = useTrackChange();
    const { mutate: changeProgress } = useProgressChange();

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
                if(canChangeProgress)
                {
                    onProgressChanged(state.progressMs);
                    setCanChangeProgress(false);
                    setTimeout(() => {
                        console.log("CAN CHANGE PROGRESS AGAIN")
                        setCanChangeProgress(true)
                    }, 2000);
                }
                break;
        }

        if (state.status === STATUS.ERROR) {
            console.error(state.errorType, state.error);
        }
    }; 

    const uris = [`spotify:playlist:${playlistId}`] 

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
            changeProgress(timestampMs);
        };

        const onRemoteTrackChanged = (trackId: string) => {
            console.log("EVENT RECEIVED: TRACK CHANGED", trackId);
            changeTrack(trackId);
        };

        const onPlaylistUpdated = () => {
            console.log("EVENT RECEIVED: PLAYLIST UPDATED");
            queryClient.invalidateQueries({ queryKey: playlistKey(playlistId) });
        };

        socket.on("togglePlay", onRemoteToggle);
        socket.on("progressChanged", onRemoteProgressChanged);
        socket.on("trackChanged", onRemoteTrackChanged);
        socket.on("playlistUpdated", onPlaylistUpdated);

        return () => {
            socket.off("togglePlay", onRemoteToggle);
            socket.off("progressChanged", onRemoteProgressChanged)
            socket.off("trackChanged", onRemoteTrackChanged)
            socket.off("playlistUpdated", onPlaylistUpdated);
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