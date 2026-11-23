import { useCallback, useEffect, useState } from "react";
import { API } from "../misc/constants";
import { getSocket } from "../socket/socket.ts";
import { User } from "../misc/types";
import { useCreatePlaylist, useDeletePlaylist } from "./usePlaylistLifecycle.ts";

const socket = getSocket();
const JAM_KEY = "jam";
type StoredJam = { playlistId: string; user: User, bootId: string };

const readStoredJam = () => {
    try {
        return JSON.parse(localStorage.getItem(JAM_KEY) ?? "null") as
            StoredJam | null;
    } catch {
        return null;
    }
};

export function useJam(accessToken: string | null)
{
    const [playlistId, setPlaylistId] = useState<string>("");
    const [userType, setUserType] = useState<User | null>(null);

    const { mutateAsync: createPlaylist } = useCreatePlaylist();
    const { mutateAsync: deletePlaylist } = useDeletePlaylist();
    

    useEffect(() => {
        if (!playlistId) return;

        const join = () => socket.emit("playlistJoin", playlistId);

        socket.on("connect", join);
        if (socket.connected) join();
        else socket.connect();

        //Ask for playback
        socket.emit("queryPlayback", playlistId)



        return () => {
            socket.off("connect", join);
        };
    }, [playlistId]);

    const createJam = useCallback(async(playlistName: string) => {
        try {
            const data = await createPlaylist(playlistName);

            //Set the jam in local storage, to keep it alive in case of refresh
            localStorage.setItem(
                JAM_KEY,
                JSON.stringify({ playlistId: data.id, user: User.Host, bootId: data.bootId })
            );

            setUserType(User.Host)
            setPlaylistId(data.id)

        } catch (err) {
            console.log("CREATE JAM ERROR", err);
        }
    }, [accessToken]);

    const joinJam = useCallback(async(playlistId: string) => {
        try {
            setUserType(User.Guest)
            setPlaylistId(playlistId)

            localStorage.setItem(
                JAM_KEY,
                JSON.stringify({ playlistId: playlistId, user: User.Guest, bootId: "GUEST"})
            );

        } catch (err) {
            console.log("CREATE JAM ERROR", err);
        }
    }, [accessToken]);

    const stopJam = useCallback(async () => {
        if (!playlistId || !accessToken) return;

        try {
            await deletePlaylist(playlistId);  
            localStorage.removeItem(JAM_KEY);
            socket.emit("jamEnd", playlistId);
            setPlaylistId("");
        } catch (err) {
            console.log("DELETE JAM ERROR", err);
        }

        //TODO: Socket event to advise guests
    }, [accessToken, playlistId]);

    const leaveJam = useCallback( () => {
        if (!playlistId) return;

        localStorage.removeItem(JAM_KEY);
        socket.emit("jamLeave", playlistId)
        setPlaylistId("");

        //TODO (in other file): Advise host that guest left jam


    }, [accessToken, playlistId])

    //ON DASHBOARD LOAD / BOOT (only when testing/server reload)
    useEffect(() => {
        const jam = readStoredJam();

        if (!jam || !accessToken) return;

        (async () => {
            try {
                const res = await fetch(`${API}/bootId`);
                const { bootId } = await res.json();

                //if bootId is the same, we are in the same server, so it is just a refresh
                //TODO: refactor, this causes jam to still be valid if guest refreshes.
                //Make guest fetch the bootId as well
                if (bootId === jam.bootId || jam.bootId == "GUEST") {
                    setPlaylistId(jam.playlistId);
                    setUserType(jam.user)
                    socket.connect();
                    socket.emit("playlistJoin", jam.playlistId);

                    //TODO: Ask for playback data on page refresh

                } 
                //Else it is old jam data, delete it
                else {
                    await deletePlaylist(jam.playlistId); 
                    localStorage.removeItem(JAM_KEY);
                    setPlaylistId("");
                }
            } catch (err) {
                console.log("JAM RESTORE ERROR", err);
            }
        })();
    }, [accessToken]);

    return { playlistId, userType, createJam, joinJam, stopJam, leaveJam}
}
