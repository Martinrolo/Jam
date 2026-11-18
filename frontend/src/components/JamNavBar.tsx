import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Button } from "react-bootstrap";
import type { Profile } from '../hooks/getProfile';
import { useJamContext } from '../contexts/JamContext';

interface JamNavBarProps {
    profile: Profile | null;
    onLogout: () => void;
}



//TODO: Add handlers that create popup, then if I confirm in that popup,
//I call the "createJam" or whatever






export default function JamNavBar({
    profile,
    onLogout,
}: JamNavBarProps) {
    const { playlistId, createJam, joinJam, stopJam } = useJamContext();

    return (
        <>
            <Navbar variant="dark" className="app-navbar">
                <Container fluid>
                    <Navbar.Brand>Jam<span>App</span></Navbar.Brand>
                    <Nav className="ms-auto flex-row gap-2">
                        {playlistId === null ? (
                            <>
                                <Button className="btn-green join" onClick={joinJam}>
                                    Join Jam
                                </Button>
                                <Button className="btn-green" onClick={createJam}>
                                    + Create Jam
                                </Button>
                            </>

                        ) : (
                            <Button variant="danger" onClick={stopJam}>
                                Stop Jam
                            </Button>
                        )}
                        <Button className="btn-danger" onClick={onLogout} variant="outline-danger">Logout</Button>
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
        </>
    )
}