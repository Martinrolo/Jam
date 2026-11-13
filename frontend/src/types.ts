export interface TrackInfo {
    id: string;
    name: string;
    artists: { name: string }[];
    album: { name: string };
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}