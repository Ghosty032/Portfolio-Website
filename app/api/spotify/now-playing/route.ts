import { NextResponse } from "next/server"

// Always hit Spotify at request time — this response must never be cached
export const dynamic = "force-dynamic"
export const revalidate = 0

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET
const REFRESH_TOKEN = process.env.SPOTIFY_REFRESH_TOKEN

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token"
// additional_types=episode so podcasts report as playing instead of a bare 204
const NOW_PLAYING_ENDPOINT =
    "https://api.spotify.com/v1/me/player/currently-playing?additional_types=episode"

interface SpotifyArtist {
    name: string
}

interface SpotifyImage {
    url: string
}

interface NowPlayingResponse {
    is_playing?: boolean
    currently_playing_type?: string
    item?: {
        name: string
        artists?: SpotifyArtist[]
        show?: { name: string }
        album?: { name: string; images?: SpotifyImage[] }
        images?: SpotifyImage[]
        external_urls?: { spotify?: string }
    } | null
}

// Access tokens last an hour; refreshing on every 30s poll is wasteful and
// hammers the token endpoint for no reason. Cached per server instance.
let cachedToken: { value: string; expiresAt: number } | null = null

async function getAccessToken(): Promise<string> {
    if (cachedToken && Date.now() < cachedToken.expiresAt) {
        return cachedToken.value
    }

    const basic = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64")

    const response = await fetch(TOKEN_ENDPOINT, {
        method: "POST",
        headers: {
            Authorization: `Basic ${basic}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: REFRESH_TOKEN!,
        }),
        cache: "no-store",
    })

    const data = (await response.json()) as {
        access_token?: string
        expires_in?: number
        error?: string
        error_description?: string
    }

    // Surface the real reason instead of quietly sending "Bearer undefined"
    // and letting the 401 look identical to "nothing is playing".
    if (!response.ok || !data.access_token) {
        cachedToken = null
        throw new Error(
            `Spotify token refresh failed (${response.status} ${data.error ?? "unknown"}): ` +
            `${data.error_description ?? "no description"}`
        )
    }

    cachedToken = {
        value: data.access_token,
        // Refresh a minute early so a token never expires mid-request
        expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 - 60_000,
    }

    return cachedToken.value
}

export async function GET() {
    try {
        if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
            return NextResponse.json(
                { isPlaying: false, error: "Spotify credentials not configured" },
                { status: 500 }
            )
        }

        if (REFRESH_TOKEN === "your_refresh_token_here") {
            return NextResponse.json(
                { isPlaying: false, error: "Refresh token not set. Run scripts/get-spotify-token.js." },
                { status: 500 }
            )
        }

        const accessToken = await getAccessToken()

        const response = await fetch(NOW_PLAYING_ENDPOINT, {
            headers: { Authorization: `Bearer ${accessToken}` },
            cache: "no-store",
        })

        // 204 = nothing playing. Genuinely empty, not an error.
        if (response.status === 204) {
            return NextResponse.json({ isPlaying: false })
        }

        if (!response.ok) {
            // A stale cached token would show up here — drop it so the next
            // poll refreshes rather than repeating the same 401 for an hour.
            if (response.status === 401) cachedToken = null

            const body = await response.text()
            console.error(
                `Spotify now-playing failed: ${response.status} ${body.slice(0, 300)}`
            )
            return NextResponse.json(
                { isPlaying: false, error: `Spotify API returned ${response.status}` },
                { status: 502 }
            )
        }

        const song = (await response.json()) as NowPlayingResponse

        if (!song.item) {
            // Ads and private-session playback report no item
            return NextResponse.json({ isPlaying: false })
        }

        const isEpisode = song.currently_playing_type === "episode"

        return NextResponse.json({
            isPlaying: song.is_playing ?? false,
            title: song.item.name,
            artist: isEpisode
                ? song.item.show?.name ?? "Podcast"
                : song.item.artists?.map((a) => a.name).join(", ") ?? "",
            album: isEpisode ? song.item.show?.name : song.item.album?.name,
            albumImageUrl: isEpisode
                ? song.item.images?.[0]?.url
                : song.item.album?.images?.[0]?.url,
            songUrl: song.item.external_urls?.spotify,
        })
    } catch (error) {
        console.error("Error fetching Spotify data:", error)
        return NextResponse.json(
            {
                isPlaying: false,
                error: error instanceof Error ? error.message : "Failed to fetch Spotify data",
            },
            { status: 500 }
        )
    }
}
