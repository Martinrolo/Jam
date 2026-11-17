import { useEffect, useState } from "react"
import useAuth from "./Auth"
import { AuthProvider } from "./contexts/AuthContext";
import PlaylistContainer from "./PlaylistContainer";

import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Button } from "react-bootstrap";

import './styles/navbar.css'
import './styles/playlist.css'
import './styles/Search.css'


export default function Dashboard({ code }: { code: string }) {
    //get the accessToken to make requests
    const { accessToken : freshToken, error } = useAuth(code);

    const [accessToken, setAccessToken] = useState<string | null>(
        () => localStorage.getItem("accessToken")
    );

    //logout (remove token)
    const logout = () => {
        localStorage.removeItem("accessToken");
        setAccessToken(null);
        window.location.href = "/"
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
                        <Button className="btn-green">+ Create Jam</Button>
                        <Button className="btn-danger" onClick={logout} variant="outline-danger">Logout</Button>
                    </Nav>
                </Container>
            </Navbar>
            <PlaylistContainer />
        </AuthProvider>
    )
};