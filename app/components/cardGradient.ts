// The moving red, black and blue gradient on the cards and behind the hero.
// It's drawn once, small, and each card copies the piece it is lying on.

const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform vec2 size;   // canvas size in pixels
uniform float unit;  // pixels per card height
uniform float t;
uniform float hero;  // 1 for the darker hero version, 0 for the cards
void main() {
    vec2 p = gl_FragCoord.xy / unit * 1.7;
    for (float i = 1.0; i < 4.0; i++) {
        p.x += 0.75 / i * sin(i * 1.3 * p.y + t * 0.45 + i);
        p.y += 0.75 / i * cos(i * 1.2 * p.x + t * 0.35);
    }
    // One field from -1 to 1. Red sits at one end and blue at the other, so there
    // is always black between them and they never mix to purple.
    float f = sin(p.x + p.y) + 0.12;
    float fold = 0.78 + 0.22 * cos(p.x * 1.4 - p.y);
    vec3 red = vec3(0.88, 0.09, 0.16);
    vec3 light = vec3(1.0, 0.36, 0.36);
    vec3 blue = vec3(0.13, 0.32, 0.95);
    vec3 c = vec3(0.035, 0.035, 0.045);
    if (hero > 0.5) {
        // More black, and only a tint of blue. Pulled towards black on the left,
        // and all over on phones, where the text is.
        vec2 at = gl_FragCoord.xy / size;
        float wide = step(size.y, size.x);
        f -= mix(0.62 + 0.3 * (1.0 - at.x), 1.0 - smoothstep(0.3, 0.92, at.x), wide) - 0.05;
        c = mix(c, vec3(0.34, 0.02, 0.06), smoothstep(-0.1, 0.4, f));
        c = mix(c, red, smoothstep(0.25, 0.8, f) * fold);
        c = mix(c, light, smoothstep(0.8, 1.12, f) * 0.6 * fold);
        c = mix(c, blue, smoothstep(-0.95, -0.55, f) * (1.0 - smoothstep(-0.5, -0.2, f)) * 0.75 * smoothstep(0.2, 0.8, at.x));
    } else {
        c = mix(c, red, smoothstep(-0.05, 0.6, f) * fold);
        c = mix(c, light, smoothstep(0.75, 1.12, f) * 0.75 * fold);
        c = mix(c, blue, smoothstep(0.3, 0.88, -f) * fold);
    }
    gl_FragColor = vec4(c, 1.0);
}`

type CardGradient = {
    canvas: HTMLCanvasElement
    draw: (width: number, height: number, unit: number, seconds: number) => void
    dispose: () => void
}

// null when the browser has no WebGL; the cards then keep their CSS gradient
function createCardGradient(hero: boolean): CardGradient | null {
    const canvas = document.createElement("canvas")
    const gl = canvas.getContext("webgl", { antialias: false, depth: false })
    const program = gl?.createProgram()
    if (!gl || !program) return null

    for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
        const shader = gl.createShader(type)
        if (!shader) return null
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
    gl.useProgram(program)

    // One triangle that covers the canvas
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(program, "a")
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    gl.uniform1f(gl.getUniformLocation(program, "hero"), hero ? 1 : 0)
    const sizeAt = gl.getUniformLocation(program, "size")
    const unitAt = gl.getUniformLocation(program, "unit")
    const timeAt = gl.getUniformLocation(program, "t")

    return {
        canvas,
        draw(width, height, unit, seconds) {
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width
                canvas.height = height
                gl.viewport(0, 0, width, height)
            }
            gl.uniform2f(sizeAt, width, height)
            gl.uniform1f(unitAt, unit)
            gl.uniform1f(timeAt, seconds)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
        },
        dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
    }
}

// The gradient drifts slowly, so 30 frames a second look the same as 60 and leave
// the page idle half the time. The wait is a little short of 1/30s, because it then
// runs on to the next frame.
const REST_MS = 25

// Draws the gradient over and over and hands it to paint, until the returned
// function is called. Starts over if the browser drops the page's graphics.
export function runCardGradient({
    width,
    height,
    unit,
    speed = 1,
    hero = false,
    still = false,
    smooth,
    skip,
    paint,
}: {
    width: number
    height: number
    unit: number
    speed?: number
    // The darker version, with room for text
    hero?: boolean
    // Draw one frame and stop
    still?: boolean
    // Checked every frame; true draws every frame, for when paint follows the scroll
    smooth?: () => boolean
    // Checked every frame; true leaves the cards as they are
    skip?: () => boolean
    paint: (source: HTMLCanvasElement) => void
}) {
    let gradient: CardGradient | null = null
    let frame = 0
    let rest: ReturnType<typeof setTimeout> | undefined

    const stop = () => {
        cancelAnimationFrame(frame)
        clearTimeout(rest)
        gradient?.canvas.removeEventListener("webglcontextlost", restart)
        gradient?.dispose()
        gradient = null
    }
    const start = () => {
        const g = createCardGradient(hero)
        if (!g) return
        gradient = g
        g.canvas.addEventListener("webglcontextlost", restart)
        // Draw once straight away, so the slow first draw is over early
        g.draw(width, height, unit, 0)
        if (still) return paint(g.canvas)
        frame = requestAnimationFrame(function next(now) {
            if (smooth?.()) frame = requestAnimationFrame(next)
            else rest = setTimeout(() => (frame = requestAnimationFrame(next)), REST_MS)
            if (skip?.()) return
            g.draw(width, height, unit, (now / 1000) * speed)
            paint(g.canvas)
        })
    }
    function restart() {
        stop()
        start()
    }

    start()
    return stop
}
