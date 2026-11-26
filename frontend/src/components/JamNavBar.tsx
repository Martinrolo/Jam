import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Button, Dropdown } from "react-bootstrap";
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

    // inside the component, before return:
    const avatar = profile?.images?.[0]?.url ? (
        <img src={profile.images[0].url} alt="Profile" className="nav-avatar" />
    ) : (
        <div className="nav-avatar" style={{ background: "#444" }} />
    );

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

                    {/* Desktop / tablet: your existing buttons */}
                    <Nav className="ms-auto flex-row flex-nowrap align-items-center gap-2 d-none d-md-flex">
                        {playlistId === "" ? (
                            <>
                                <Button size="sm" className="btn-green join" onClick={() => setMode("join")}>Join Jam</Button>
                                <Button size="sm" className="btn-green" onClick={() => setMode("create")}>+ Create Jam</Button>
                            </>
                        ) : userType === User.Host ? (
                            <Button size="sm" variant="danger" onClick={handleStopJam}>Stop Jam</Button>
                        ) : (
                            <Button size="sm" variant="danger" onClick={handleLeaveJam}>Leave Jam</Button>
                        )}
                        <Button size="sm" className="btn-danger" variant="outline-danger" onClick={onLogout}>Logout</Button>
                        {profile && avatar}
                    </Nav>

                    {/*mobile*/}
                    <div className="ms-auto d-flex align-items-center gap-2 d-md-none">
                        <Dropdown align="end">
                            <Dropdown.Toggle as="button" className="menu-toggle" id="mobile-nav-menu" aria-label="Open menu">
                                <span className="menu-bar" />
                                <span className="menu-bar" />
                                <span className="menu-bar" />
                            </Dropdown.Toggle>
                            <Dropdown.Menu variant="dark">
                                {playlistId === "" ? (
                                    <>
                                        <Dropdown.Item onClick={() => setMode("join")}>Join Jam</Dropdown.Item>
                                        <Dropdown.Item onClick={() => setMode("create")}>+ Create Jam</Dropdown.Item>
                                    </>
                                ) : userType === User.Host ? (
                                    <Dropdown.Item onClick={handleStopJam}>Stop Jam</Dropdown.Item>
                                ) : (
                                    <Dropdown.Item onClick={handleLeaveJam}>Leave Jam</Dropdown.Item>
                                )}
                                <Dropdown.Divider />
                                <Dropdown.Item className="text-danger" onClick={onLogout}>Logout</Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                        {profile && avatar}
                    </div>
                </Container>
            </Navbar>
        </>
    )
}