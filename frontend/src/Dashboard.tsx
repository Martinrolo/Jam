import { useEffect, useState } from "react"
import useAuth from "./Auth"
import { AuthProvider } from "./contexts/AuthContext";
import JamContainer from "./JamContainer";
import { API } from './misc/constants';

import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Button } from "react-bootstrap";
import { getProfile, type Profile } from './hooks/getProfile'

const JAM_KEY = "jam";


export default function Dashboard({ code }: { code: string }) {
    //get the accessToken to make requests
    const { accessToken : freshToken, error } = useAuth(code);
    const [playlistId, setPlaylistId] = useState<string | null>(null);

    const [accessToken, setAccessToken] = useState<string | null>(
        () => localStorage.getItem("accessToken")
    );

    const [profile, setProfile] = useState<Profile | null>(null);

    useEffect(() => {
        if (!accessToken) return;
        getProfile(accessToken).then(setProfile);
    }, [accessToken]);

    const readStoredJam = () => {
        try {
            return JSON.parse(localStorage.getItem(JAM_KEY) ?? "null") as
                { playlistId: string; bootId: string } | null;
        } catch {
            return null;
        }
    };

    const deletePlaylist = async (id: string) => {
        const res = await fetch(`${API}/deletePlaylist`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ accessToken, playlistId: id }),
        });
        if (!res.ok) throw new Error("Failed to delete playlist");
    };

    //logout (remove token)
    const logout = () => {
        localStorage.removeItem("accessToken");
        setAccessToken(null);
        window.location.href = "/"
    };

    //create a jam
    const createJam = async() => {
        //TODO: Custom hook for song removal
        try {
            const uid = crypto.randomUUID();
            const res = await fetch(`${API}/createPlaylist`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    accessToken,
                    uid
                }),
            });

            if (!res.ok) throw new Error("Failed to remove song");
            const data = await res.json()

            localStorage.setItem(
                JAM_KEY,
                JSON.stringify({ playlistId: data.id, bootId: data.bootId })
            );

            setPlaylistId(data.id)

        } catch (err) {
            console.log("CREATE JAM ERROR");
        }
    };

    //stop the jam
    const stopJam = async() => {
        //TODO: move to custom hook
        if (!playlistId) return;
        try {
            await deletePlaylist(playlistId);
            localStorage.removeItem(JAM_KEY);
            setPlaylistId(null);
        } catch (err) {
            console.log("DELETE JAM ERROR", err);
        }
    };

    //ON DASHBOARD LOAD / BOOT
    useEffect(() => {
        const jam = readStoredJam();

        if (!jam || !accessToken) return;

        (async () => {
            try {
                const res = await fetch(`${API}/bootId`);
                const { bootId } = await res.json();

                console.log("SERVER BOOT ID:" + bootId)
                console.log("JAM BOOT ID: " + jam.bootId)

                //if bootId is the same, we are in the same server, so it is just a refresh
                if (bootId === jam.bootId) {
                    setPlaylistId(jam.playlistId);
                } else {
                    await deletePlaylist(jam.playlistId);
                    localStorage.removeItem(JAM_KEY);
                    setPlaylistId(null);
                }
            } catch (err) {
                console.log("JAM RESTORE ERROR", err);
            }
        })();
    }, [accessToken]);

    //save new token
    useEffect(() => {
        if (freshToken) {
            localStorage.setItem("accessToken", freshToken);
            setAccessToken(freshToken);
        }
    }, [freshToken]);

    //error management
    if (error) return <p>Error: {error}</p>;
    if (!accessToken) return <p>Logging in...</p>;

    return (
        <AuthProvider accessToken={accessToken}>
            <Navbar variant="dark" className="app-navbar">
                <Container fluid>
                    <Navbar.Brand>Jam<span>App</span></Navbar.Brand>
                    <Nav className="ms-auto flex-row gap-2">
                        {playlistId === null ? (
                            <Button className="btn-green" onClick={createJam}>
                                + Create Jam
                            </Button>
                        ) : (
                            <Button variant="danger" onClick={stopJam}>
                                Stop Jam
                            </Button>
                        )}
                        <Button className="btn-danger" onClick={logout} variant="outline-danger">Logout</Button>
                        {profile && (
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                {profile.images?.[0]?.url ? (
                                    <img
                                        src={profile.images[0].url}
                                        width={36}
                                        height={36}
                                        style={{ borderRadius: "50%" }}
                                    />
                                ) : (
                                    <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#444" }} />
                                )}
                            </div>
                        )}
                    </Nav>
                </Container>
            </Navbar>
            <JamContainer playlist={playlistId}/>
        </AuthProvider>
    )
}; 