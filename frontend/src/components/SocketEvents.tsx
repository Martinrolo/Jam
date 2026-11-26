import { useEffect, type Dispatch, type RefObject, type SetStateAction } from "react";
import { fetchPlayback, useProgressChange, useSetPlayback, useTrackChange } from "../hooks/usePlaybackEvents";
import { getSocket } from "../socket/socket";
import { playlistKey } from "../hooks/useSetPlaylist";
import { useQueryClient } from "@tanstack/react-query";
import { useJamContext } from "../contexts/JamContext";
import type { PlaybackState, Track } from "../misc/types";
import { useAccessToken } from "../contexts/AuthContext";

interface SocketEventsProps {
    setPlay: Dispatch<SetStateAction<boolean>>;
    deviceId: string;
    currentTrackId: RefObject<string | null>;
}

export function SocketEvents({ setPlay, deviceId, currentTrackId } : SocketEventsProps) {
    const { mutate: changeTrack } = useTrackChange();
    const { mutate: changeProgress } = useProgressChange();
    const { mutate: setPlayback } = useSetPlayback();

    const { playlistId } = useJamContext();
    const accessToken = useAccessToken();
    const queryClient = useQueryClient();

    useEffect(() => {
        const socket = getSocket();

        const onRemoteToggle = (track: string, isPlaying: boolean) => {
            console.log("EVENT RECEIVED: TOGGLE PLAY")
            console.log(track)

            setPlay(isPlaying);
        };

        const onRemoteProgressChanged = async (timestampMs: number) => {
            console.log("EVENT RECEIVED: PROGRESS CHANGED")
            changeProgress(timestampMs);
        };

        const onRemoteTrackChanged = (trackId: string) => {
            console.log("EVENT RECEIVED: TRACK CHANGED", trackId);

            if (trackId === currentTrackId.current)
            {
                console.log("TRACK IS SAME, NOT CHANGING")
                return;  
            } 

            const songs = queryClient.getQueryData<Track[]>(playlistKey(playlistId)) ?? [];
            changeTrack({ trackId, uris: songs.map((s) => s.uri) });
        };

        const onRemotePlaylistUpdated = () => {
            //TODO: fix bug that restarts playlist for other person

            console.log("EVENT RECEIVED: PLAYLIST UPDATED");
            queryClient.invalidateQueries({ queryKey: playlistKey(playlistId) });
        };

        const onRemoteQueryPlayback = async () => {
            console.log("EVENT RECEIVED: GUEST MADE QUERY PLAYBACK");

            //Fetch playback data to send it to other guests
            const playbackData = await fetchPlayback(accessToken);
            console.log(playbackData)
            socket.emit("playbackData", playlistId, playbackData) 
        }

        const onRemotePlaybackData = async(playbackData: PlaybackState) => {
            console.log("EVENT RECEIVED: GUEST RECEIVED PLAYBACK DATA")
            console.log(playbackData)
            //TODO: call fct set playback

            console.log("DEVICE ID TO SET PLAYBACK DATA: " + deviceId)
            if(playbackData != null)
            {
                setPlayback({ playbackData, deviceId });
            }
        }

        socket.on("togglePlay", onRemoteToggle);
        socket.on("progressChanged", onRemoteProgressChanged);
        socket.on("trackChanged", onRemoteTrackChanged);
        socket.on("playlistUpdated", onRemotePlaylistUpdated);
        socket.on("queryPlayback", onRemoteQueryPlayback);
        socket.on("playbackData", onRemotePlaybackData);



        return () => {
            socket.off("togglePlay", onRemoteToggle);
            socket.off("progressChanged", onRemoteProgressChanged)
            socket.off("trackChanged", onRemoteTrackChanged)
            socket.off("playlistUpdated", onRemotePlaylistUpdated);
            socket.off("queryPlayback", onRemoteQueryPlayback);
            socket.off("playbackData", onRemotePlaybackData);
        };
    }, [deviceId, playlistId, accessToken]);

    return <></>
}