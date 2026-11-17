import { useEffect, useState } from "react"
import useAuth from "./Auth"
import { AuthProvider } from "./contexts/AuthContext";
import JamContainer from "./JamContainer";
import { API } from './misc/constants';

import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Button } from "react-bootstrap";



export default function Dashboard({ code }: { code: string }) {
    //get the accessToken to make requests
    const { accessToken : freshToken, error } = useAuth(code);
    const [playlistId, setPlaylistId] = useState<string | null>(null);

    const [accessToken, setAccessToken] = useState<string | null>(
        () => localStorage.getItem("accessToken")
    );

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
            const res = await fetch(`${API}/createPlaylist`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    accessToken
                }),
            });

            if (!res.ok) throw new Error("Failed to remove song");
            const data = await res.json()
            console.log(data.id)    

            setPlaylistId(data.id)

        } catch (err) {
            console.log("CREATE JAM ERROR");
        }
    };

    //stop the jam
    const stopJam = async() => {
        //TODO: Call API
        try {
            const res = await fetch(`${API}/deletePlaylist`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    accessToken,
                    playlistId
                }),
            });

            if (!res.ok) throw new Error("Failed to remove song");
            const data = await res.json()
            console.log(data)    

            setPlaylistId(null)

        } catch (err) {
            console.log("DELETE JAM ERROR");
        }
    };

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
                    </Nav>
                </Container>
            </Navbar>
            <JamContainer playlist={playlistId}/>
        </AuthProvider>
    )
};