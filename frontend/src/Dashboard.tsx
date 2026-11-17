import { useEffect, useState } from "react"
import useAuth from "./Auth"
import { AuthProvider } from "./contexts/AuthContext";
import JamContainer from "./JamContainer";
import { API } from './misc/constants';

import { getProfile, type Profile } from './hooks/getProfile'
import JamNavBar from "./components/JamNavBar";
import { useJam } from "./hooks/useJam";
import { useStoredToken } from "./hooks/useStoredToken";


export default function Dashboard({ code }: { code: string }) {
    //get the accessToken to make requests
    const { accessToken : newToken, error } = useAuth(code);
    const { accessToken, logout } = useStoredToken(newToken);
    const { playlistId, createJam, stopJam } = useJam(accessToken);
    
    const [profile, setProfile] = useState<Profile | null>(null);

    //get profile data of current logged user
    useEffect(() => {
        if (!accessToken) return;
        getProfile(accessToken).then(setProfile);
    }, [accessToken]);

    //error management
    if (error) return <p>Error: {error}</p>;
    if (!accessToken) return <p>Logging in...</p>;

    return (
        <AuthProvider accessToken={accessToken}>
            <JamNavBar
                playlistId={playlistId}
                profile={profile}
                onCreateJam={createJam}
                onStopJam={stopJam}
                onLogout={logout}
            />
            <JamContainer playlist={playlistId}/>
        </AuthProvider>
    )
};  