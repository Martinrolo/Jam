
import { API } from "../misc/constants";

export type Profile = {
    id: string;
    images: { url: string; height: number | null; width: number | null }[];
};

export async function getProfile(accessToken: string): Promise<Profile | null> {
    try {
        const res = await fetch(`${API}/getProfile`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ accessToken }),
        });

        if (!res.ok) throw new Error("Server error");

        const data = await res.json();
        console.log("getProfile response:", data);

        return {
            id: data.id,
            images: data.images ?? [],
        };
    } catch (err) {
        console.error(err);
        return null;
    }
}