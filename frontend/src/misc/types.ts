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