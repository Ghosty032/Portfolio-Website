// Gets a Spotify refresh token for the "now playing" card.
//
//   1. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local
//   2. Register REDIRECT_URI (below) on the app in the Spotify dashboard
//   3. node scripts/get-spotify-token.js            (--no-open: just print the URL)
//
// The token is printed here and nowhere else. Treat it like a password.

const { randomBytes } = require("node:crypto")
const { existsSync } = require("node:fs")
const { createServer } = require("node:http")
const path = require("node:path")

const HOST = "127.0.0.1"
const PORT = 3000
const CALLBACK_PATH = "/api/auth/callback/spotify"
const REDIRECT_URI = `http://${HOST}:${PORT}${CALLBACK_PATH}`
const SCOPE = "user-read-currently-playing"

const envFile = path.join(__dirname, "..", ".env.local")
if (existsSync(envFile)) process.loadEnvFile(envFile)

const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: clientSecret } = process.env
if (!clientId || !clientSecret) {
    console.error(`Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET.\nAdd both to ${envFile} and run this again.`)
    process.exit(1)
}

// Ties the callback to this run, so a stray or forged request is ignored.
const state = randomBytes(16).toString("hex")

const authUrl = new URL("https://accounts.spotify.com/authorize")
authUrl.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    scope: SCOPE,
    state,
    show_dialog: "true",
}).toString()

async function exchangeCode(code) {
    const res = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI }),
    })
    const data = await res.json()
    if (!res.ok || !data.refresh_token) {
        throw new Error(`Token exchange failed (${res.status} ${data.error ?? "unknown"}): ${data.error_description ?? ""}`)
    }
    return data
}

// Make the same call the site makes, so a problem shows up now, not after deploying.
async function checkAccess(accessToken) {
    const res = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
        headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (res.ok) return "Checked: Spotify accepts the token for the now-playing endpoint."
    return `WARNING: got a token, but the now-playing check returned ${res.status}: ${(await res.text()).slice(0, 300)}`
}

function finish(res, status, message, exitCode) {
    res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8", Connection: "close" })
    res.end(message)
    process.exitCode = exitCode
    server.close()
}

let handled = false
const server = createServer(async (req, res) => {
    const url = new URL(req.url, REDIRECT_URI)
    if (url.pathname !== CALLBACK_PATH) return res.writeHead(404).end()
    if (handled || url.searchParams.get("state") !== state) {
        return res.writeHead(400).end("This callback doesn't match the current run. Use the newest link from the terminal.")
    }
    handled = true

    const code = url.searchParams.get("code")
    if (!code) {
        console.error(`\nSpotify did not authorize: ${url.searchParams.get("error") ?? "no code returned"}`)
        return finish(res, 400, "Not authorized. See the terminal.", 1)
    }

    try {
        const tokens = await exchangeCode(code)
        console.log(`\nSPOTIFY_REFRESH_TOKEN=${tokens.refresh_token}\n`)
        console.log(await checkAccess(tokens.access_token).catch((e) => `WARNING: couldn't check the token: ${e.message}`))
        console.log("Put it in .env.local and in Vercel's environment variables, then redeploy.")
        finish(res, 200, "Done. The token is in your terminal; you can close this tab.", 0)
    } catch (error) {
        console.error(`\n${error.message}`)
        finish(res, 500, "Something went wrong. See the terminal.", 1)
    }
})

server.on("error", (error) => {
    console.error(
        error.code === "EADDRINUSE"
            ? `Port ${PORT} is in use. Stop the dev server (npm run dev) and run this again.`
            : error.message
    )
    process.exit(1)
})

server.listen(PORT, HOST, async () => {
    console.log(`Redirect URI that must be registered in the Spotify dashboard:\n  ${REDIRECT_URI}\n`)
    console.log(`Log in with your Spotify account here:\n  ${authUrl}\n\nWaiting... (Ctrl+C to cancel)`)
    if (process.argv.includes("--no-open")) return
    try {
        const { default: open } = await import("open")
        await open(authUrl.toString())
    } catch {
        // The link is printed above; opening it is only a convenience.
    }
})
