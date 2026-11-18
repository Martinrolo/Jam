import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Button, Placeholder } from "react-bootstrap";
import type { Profile } from '../hooks/getProfile';
import { useJamContext } from '../contexts/JamContext';
import SpotifyPopup from './Popup';
import { useState } from 'react';

interface JamNavBarProps {
    profile: Profile | null;
    onLogout: () => void;
}

type JamMode = "join" | "create" | null;



//TODO: Add handlers that create popup, then if I confirm in that popup,
//I call the "createJam" or whatever






export default function JamNavBar({
    profile,
    onLogout,
}: JamNavBarProps) {
    const { playlistId, createJam, joinJam, stopJam } = useJamContext();
    const [open, setOpen] = useState<boolean>(false);
    const [mode, setMode] = useState<JamMode>(null)


    const handleJoinJam = () => {
        setOpen(true);
        //TODO: Add popup dynamically? And call joinJam if clickes on got it
    }

    const handleCreateJam = () => {
        //TODO: set creating jam false if close popup
        setOpen(true);
        //TODO: Add popup dynamically? And call joinJam if clickes on got it
    }

    const handleStopJam = () => {
        //Stop jam locally
        stopJam();

        //TODO: Send over socket the end of the jam
    }

    const handlePopupAction = () => {
        if (mode === "join") handleJoinJam();
        if (mode === "create") handleCreateJam();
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
                onAction={handlePopupAction}
                title={config?.title}
                actionBtnLabel={config?.actionBtnLabel}
                body={config?.body}
                placeHolder={config?.placeHolder}>
            </SpotifyPopup>

            <Navbar variant="dark" className="app-navbar">
                <Container fluid>
                    <Navbar.Brand>Jam<span>App</span></Navbar.Brand>
                    <Nav className="ms-auto flex-row gap-2">
                        {playlistId === null ? (
                            <>
                                <Button className="btn-green join" onClick={() => setMode("join")}>
                                    Join Jam
                                </Button>
                                <Button className="btn-green" onClick={() => setMode("create")}>
                                    + Create Jam
                                </Button>
                            </>

                        ) : (
                            <Button variant="danger" onClick={handleStopJam}>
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