export interface Track {
    uri: string;
    id: string;
    name: string;
    artists: { name: string }[];
    album: { name: string, images: { url: string}[] };
    profileImage?: string | null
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