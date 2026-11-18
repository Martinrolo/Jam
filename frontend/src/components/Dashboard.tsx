import { useEffect, useState } from "react"
import { logout }  from "../hooks/useAuth"
import { AuthProvider, useAccessToken } from "../contexts/AuthContext";

import JamNavBar from "../components/JamNavBar";
import JamContainer from "./JamContainer";
import { JamProvider } from "../contexts/JamContext";

import { getProfile, type Profile } from '../hooks/getProfile'


export default function Dashboard({ code }: { code: string }) {
    return (
        <AuthProvider code={code}>
            <DashboardContent />
        </AuthProvider>
    );
}

function DashboardContent() {
    const accessToken = useAccessToken();
    const [profile, setProfile] = useState<Profile | null>(null);

    useEffect(() => {
        getProfile(accessToken).then(setProfile);
    }, [accessToken]);

    return (
        <JamProvider accessToken={accessToken}>
            <JamNavBar profile={profile} onLogout={logout} />
            <JamContainer />
        </JamProvider>
    );
}