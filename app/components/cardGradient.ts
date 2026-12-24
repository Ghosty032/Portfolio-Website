// The moving orange, black and teal gradient behind the skill cards. It's drawn
// once, small, and each card copies the piece of it that the card is lying on.

const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform float unit;  // pixels per card height
uniform float t;
void main() {
    vec2 p = gl_FragCoord.xy / unit * 1.7;
    for (float i = 1.0; i < 4.0; i++) {
        p.x += 0.75 / i * sin(i * 1.3 * p.y + t * 0.45 + i);
        p.y += 0.75 / i * cos(i * 1.2 * p.x + t * 0.35);
    }
    // One field from -1 to 1. Orange sits at one end and teal at the other, so
    // there is always black between them and they never mix to brown.
    float f = sin(p.x + p.y) + 0.12;
    float fold = 0.78 + 0.22 * cos(p.x * 1.4 - p.y);
    vec3 c = vec3(0.035, 0.035, 0.045);
    c = mix(c, vec3(0.94, 0.30, 0.13), smoothstep(-0.05, 0.6, f) * fold);
    c = mix(c, vec3(1.0, 0.62, 0.36), smoothstep(0.75, 1.12, f) * 0.75 * fold);
    c = mix(c, vec3(0.05, 0.70, 0.66), smoothstep(0.3, 0.88, -f) * fold);
    gl_FragColor = vec4(c, 1.0);
}`

type CardGradient = {
    canvas: HTMLCanvasElement
    draw: (width: number, height: number, unit: number, seconds: number) => void
    dispose: () => void
}

// null when the browser has no WebGL; the cards then keep their CSS gradient
function createCardGradient(): CardGradient | null {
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
            gl.uniform1f(unitAt, unit)
            gl.uniform1f(timeAt, seconds)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
        },
        dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
    }
}

// Draws the gradient every frame and hands it to paint, until the returned
// function is called. Starts over if the browser drops the page's graphics.
export function runCardGradient({
    width,
    height,
    unit,
    still = false,
    skip,
    paint,
}: {
    width: number
    height: number
    unit: number
    // Draw one frame and stop
    still?: boolean
    // Checked every frame; true leaves the cards as they are
    skip?: () => boolean
    paint: (source: HTMLCanvasElement) => void
}) {
    let gradient: CardGradient | null = null
    let frame = 0

    const stop = () => {
        cancelAnimationFrame(frame)
        gradient?.canvas.removeEventListener("webglcontextlost", restart)
        gradient?.dispose()
        gradient = null
    }
    const start = () => {
        const g = createCardGradient()
        if (!g) return
        gradient = g
        g.canvas.addEventListener("webglcontextlost", restart)
        // Draw once straight away, so the slow first draw is over early
        g.draw(width, height, unit, 0)
        if (still) return paint(g.canvas)
        frame = requestAnimationFrame(function next(now) {
            frame = requestAnimationFrame(next)
            if (skip?.()) return
            g.draw(width, height, unit, now / 1000)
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
