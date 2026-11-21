import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Button } from "react-bootstrap";
import type { Profile } from '../hooks/getProfile';
import { useJamContext } from '../contexts/JamContext';
import SpotifyPopup from './Popup';
import { useState } from 'react';
import { User } from '../misc/types';

interface JamNavBarProps {
    profile: Profile | null;
    onLogout: () => void;
}

type JamMode = "join" | "create" | null;

export default function JamNavBar({
    profile,
    onLogout,
}: JamNavBarProps) {
    const { playlistId, userType, createJam, joinJam, stopJam, leaveJam } = useJamContext();
    const [mode, setMode] = useState<JamMode>(null)

    const handleJoinJam = (playlistId: string) => {
        joinJam(playlistId)

    }

    const handleCreateJam = (playlistName: string) => {
        createJam(playlistName)  
    }

    const handleStopJam = () => {
        stopJam();
    }

    const handleLeaveJam = () => {
        leaveJam()
    }


    const handlePopupAction = (nameOrId: string) => {
        if (mode === "join") handleJoinJam(nameOrId);
        if (mode === "create") handleCreateJam(nameOrId);
        setMode(null);
    };

    const popupConfig = {
        join: {
            title: "Join an existing jam",
            actionBtnLabel: "Join",
            body: "Enter the jam code to join.",
            placeHolder: "Type Jam ID..."
        },
        create: {
            title: "Create a new jam",
            actionBtnLabel: "Create",
            body: "Start a jam and invite others to add songs.",
            placeHolder: "Type playlist name..."
        },
    };

    //Set the config of the popup if a mode was set
    const config = mode ? popupConfig[mode] : null;

    return (
        <>
            <SpotifyPopup 
                open={mode !== null} 
                onCancel={() => setMode(null)} 
                onAction={(nameOrId) => handlePopupAction(nameOrId)}
                title={config?.title}
                actionBtnLabel={config?.actionBtnLabel}
                body={config?.body}
                placeHolder={config?.placeHolder}>
            </SpotifyPopup>

            <Navbar variant="dark" className="app-navbar">
                <Container fluid>
                    <Navbar.Brand>Jam<span>App</span></Navbar.Brand>
                    <Nav className="ms-auto flex-row gap-2">


                        {/* //TODO: "leave jam" if its a guest joining */}
                        { playlistId === "" ? (
                            <>
                                <Button className="btn-green join" onClick={() => setMode("join")}>
                                    Join Jam
                                </Button>
                                <Button className="btn-green" onClick={() => setMode("create")}>
                                    + Create Jam
                                </Button>
                            </>
                        ) : userType === User.Host ? (
                            <Button variant="danger" onClick={handleStopJam}>
                                Stop Jam
                            </Button>
                        ) : (
                            <Button variant="danger" onClick={handleLeaveJam}>
                                Leave Jam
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