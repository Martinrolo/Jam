import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Button } from "react-bootstrap";
import type { Profile } from '../hooks/getProfile';

interface JamNavBarProps {
    playlistId: string | null;
    profile: Profile | null;
    onCreateJam: () => void;
    onStopJam: () => void;
    onLogout: () => void;
}


export default function JamNavBar({
    playlistId,
    profile,
    onCreateJam,
    onStopJam,
    onLogout,
}: JamNavBarProps) {
    return (
        <>
            <Navbar variant="dark" className="app-navbar">
                <Container fluid>
                    <Navbar.Brand>Jam<span>App</span></Navbar.Brand>
                    <Nav className="ms-auto flex-row gap-2">
                        {playlistId === null ? (
                            <Button className="btn-green" onClick={onCreateJam}>
                                + Create Jam
                            </Button>
                        ) : (
                            <Button variant="danger" onClick={onStopJam}>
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