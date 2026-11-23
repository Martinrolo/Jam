export interface Track {
    uri: string;
    id: string;
    name: string;
    artists: { name: string }[];
    album: { name: string, images: { url: string}[] };
    profileImage?: string | null
}

export interface PlaybackState {
    is_playing: boolean;
    progress_ms: number | null;
    shuffle_state: boolean;
    repeat_state: "off" | "track" | "context";
    device: {
        id: string | null;
        name: string;
        type: string;
        volume_percent: number | null;
        is_active: boolean;
    } | null;
    item: Track | null;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export const User = {
  Host: "host",
  Guest: "guest",
} as const;
export type User = (typeof User)[keyof typeof User];