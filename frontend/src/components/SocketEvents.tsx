import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useProgressChange, useTrackChange } from "../hooks/usePlaybackEvents";
import { getSocket } from "../socket/socket";
import { playlistKey } from "../hooks/useSetPlaylist";
import { useQueryClient } from "@tanstack/react-query";
import { useJamContext } from "../contexts/JamContext";

interface SocketEventsProps {
    setPlay: Dispatch<SetStateAction<boolean>>;
}

export function SocketEvents({ setPlay } : SocketEventsProps) {
    const { mutate: changeTrack } = useTrackChange();
    const { mutate: changeProgress } = useProgressChange();
    const { playlistId } = useJamContext();
    const queryClient = useQueryClient();


    //TODO: Move this to separate file/component
    useEffect(() => {
        const socket = getSocket();

        const onRemoteToggle = (track: string, isPlaying: boolean) => {
            console.log("EVENT RECEIVED: TOGGLE PLAY")
            console.log(track)
            console.log(isPlaying)

            //TODO: Play via API call?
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

    return <></>
}