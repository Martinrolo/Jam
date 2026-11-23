import { useEffect, type Dispatch, type SetStateAction } from "react";
import { fetchPlayback, useGetPlayback, useProgressChange, useTrackChange } from "../hooks/usePlaybackEvents";
import { getSocket } from "../socket/socket";
import { playlistKey } from "../hooks/useSetPlaylist";
import { useQueryClient } from "@tanstack/react-query";
import { useJamContext } from "../contexts/JamContext";
import type { PlaybackState, Track } from "../misc/types";
import { useAccessToken } from "../contexts/AuthContext";

interface SocketEventsProps {
    setPlay: Dispatch<SetStateAction<boolean>>;
}

export function SocketEvents({ setPlay } : SocketEventsProps) {
    const { mutate: changeTrack } = useTrackChange();
    const { mutate: changeProgress } = useProgressChange();
    const { playlistId } = useJamContext();
    const accessToken = useAccessToken();
    const queryClient = useQueryClient();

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
            const songs = queryClient.getQueryData<Track[]>(playlistKey(playlistId)) ?? [];
            changeTrack({ trackId, uris: songs.map((s) => s.uri) });
        };

        const onPlaylistUpdated = () => {
            console.log("EVENT RECEIVED: PLAYLIST UPDATED");
            queryClient.invalidateQueries({ queryKey: playlistKey(playlistId) });
        };

        const onQueryPlayback = async () => {
            console.log("EVENT RECEIVED: GUEST MADE QUERY PLAYBACK");

            const playbackData = await fetchPlayback(accessToken);
            console.log(playbackData)

            //TODO: Set that playback to THIS user as well before emitting it

            socket.emit("playbackData", playlistId, playbackData) 
        }

        const onPlaybackData = async(playbackData: PlaybackState) => {
            console.log("EVENT RECEIVED: GUEST RECEIVED PLAYBACK DATA")
            console.log(playbackData)
            //TODO: call fct set playback


        }

        socket.on("togglePlay", onRemoteToggle);
        socket.on("progressChanged", onRemoteProgressChanged);
        socket.on("trackChanged", onRemoteTrackChanged);
        socket.on("playlistUpdated", onPlaylistUpdated);
        socket.on("queryPlayback", onQueryPlayback);
        socket.on("playbackData", onPlaybackData);



        return () => {
            socket.off("togglePlay", onRemoteToggle);
            socket.off("progressChanged", onRemoteProgressChanged)
            socket.off("trackChanged", onRemoteTrackChanged)
            socket.off("playlistUpdated", onPlaylistUpdated);
            socket.off("queryPlayback", onQueryPlayback);
            socket.off("playbackData", onPlaybackData);
        };
    }, []);

    return <></>
}