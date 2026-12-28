import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame, useThree, type ThreeElements } from "@react-three/fiber"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { CAFE_NAME } from "@/components/cafe/name"
import type { Conditions, Phase } from "@/components/window-view/conditions"
import { CLOUDS, DARKNESS, getSky, GREYNESS, isWet, random, SEASON } from "@/components/window-view/scene"

/* The glass has a radius of 2 around the origin. */
const GROUND = -.7
const SKY_RADIUS = 1.96
const SNOW = "#f4f8fb"

/* Ambient colour and strength, sun or moon colour and strength. */
const LIGHTS: Record<Phase, [string, number, string, number]> = {
    sunrise: ["#e8bcb4", 1.5, "#ffb070", 1.8],
    morning: ["#e2ecf5", 1.9, "#fff0d0", 1.8],
    noon: ["#ffffff", 2, "#ffffff", 2],
    afternoon: ["#fbe8c8", 1.8, "#ffdf9a", 2],
    sunset: ["#c890a0", 1.4, "#ff9058", 1.8],
    evening: ["#7272b0", 1.2, "#8080c8", .6],
    night: ["#5c6ca4", 1, "#9ab0e0", .6],
}

type Vector = [number, number, number]

const isReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
const isDarkPhase = (phase: Phase) => phase === "evening" || phase === "night"
const isSnowy = ({ season, weather }: Conditions) => season === "winter" || weather === "snow"

function Controls() {
    const { camera, gl } = useThree()
    const controls = useRef<OrbitControls | null>(null)

    useEffect(() => {
        const orbit = new OrbitControls(camera, gl.domElement)
        orbit.target.set(0, -.2, 0)
        orbit.enablePan = false
        orbit.enableDamping = true
        orbit.minDistance = 2.6
        orbit.maxDistance = 16
        orbit.autoRotate = !isReducedMotion()
        orbit.autoRotateSpeed = .7
        orbit.addEventListener("start", () => { orbit.autoRotate = false })
        controls.current = orbit
        return () => orbit.dispose()
    }, [camera, gl])

    useFrame((_, delta) => controls.current?.update(delta))
    return null
}

/* Height of the dials below and the hint above the globe, in CSS pixels. */
const PANEL = 200
const HINT = 40

/* The canvas fills the screen; this centres the globe in the space the dials leave free. */
function FitCamera() {
    const { camera, size: { width, height } } = useThree()
    const isPortrait = width < height

    useEffect(() => {
        if (camera instanceof THREE.PerspectiveCamera) camera.setViewOffset(width, height, 0, (PANEL - HINT) / 2, width, height)
    }, [camera, width, height])

    useEffect(() => {
        const distance = Math.max(6.1 * height / width, 6.9 * height / Math.max(height - PANEL - HINT, 1))
        camera.position.set(1.2, 1.3, 6.4).setLength(Math.min(distance, 15))
        /* Only when the orientation changes, so zooming is not undone. */
    }, [camera, isPortrait])
    return null
}

function Block({ size, color, glow, ...props }: ThreeElements["mesh"] & { size: Vector; color: string; glow?: number }) {
    return (
        <mesh {...props}>
            <boxGeometry args={size} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={glow ?? 0} />
        </mesh>
    )
}

function Ball({ radius, color, ...props }: ThreeElements["mesh"] & { radius: number; color: string }) {
    return (
        <mesh {...props}>
            <icosahedronGeometry args={[radius, 1]} />
            <meshLambertMaterial color={color} flatShading />
        </mesh>
    )
}

function Cone({ radius, height, color, sides = 7, ...props }: ThreeElements["mesh"] & { radius: number; height: number; color: string; sides?: number }) {
    return (
        <mesh {...props}>
            <coneGeometry args={[radius, height, sides]} />
            <meshLambertMaterial color={color} flatShading />
        </mesh>
    )
}

function Sky({ conditions }: { conditions: Conditions }) {
    const { phase, weather, now, sunrise, sunset } = conditions
    const geometry = useMemo(() => {
        const sky = getSky(conditions).map(([r, g, b]) => new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace))
        const sphere = new THREE.SphereGeometry(SKY_RADIUS, 40, 40)
        const { position } = sphere.attributes
        const colors = new Float32Array(position.count * 3)
        const color = new THREE.Color()
        for (let i = 0; i < position.count; i++) {
            const height = 1 - Math.min(Math.max((position.getY(i) - GROUND) / (SKY_RADIUS - GROUND), 0), 1)
            const step = Math.min(height, .999) * (sky.length - 1)
            color.lerpColors(sky[Math.floor(step)], sky[Math.floor(step) + 1], step % 1).toArray(colors, i * 3)
        }
        sphere.setAttribute("color", new THREE.BufferAttribute(colors, 3))
        return sphere
    }, [conditions])
    useEffect(() => () => geometry.dispose(), [geometry])

    const stars = useMemo(() => new Float32Array(Array.from({ length: 90 }, (_, i) => {
        const angle = random(i) * Math.PI * 2
        const y = .1 + random(i + 100) * 1.7
        const radius = Math.sqrt(1.9 ** 2 - y * y)
        return [Math.cos(angle) * radius, y, Math.sin(angle) * radius]
    }).flat()), [])

    const isClear = weather === "clear" || weather === "partly"
    const isDay = now >= sunrise - 40 && now <= sunset + 35
    const passed = Math.min(Math.max(isDay ? (now - sunrise) / (sunset - sunrise) : ((now - sunset + 1440) % 1440) / (1440 - sunset + sunrise), .04), .96)
    const isLow = phase === "sunrise" || phase === "sunset"
    const height = Math.sin(passed * Math.PI)
    const light: Vector = [-Math.cos(passed * Math.PI) * 1.35, -.35 + height * 1.65, -1.05 + height * .45]

    return (
        <>
            <mesh geometry={geometry}>
                <meshBasicMaterial vertexColors side={THREE.BackSide} />
            </mesh>
            {isClear && isDarkPhase(phase) && (
                <points>
                    <bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry>
                    <pointsMaterial color="#f0ecd6" size={1} sizeAttenuation={false} />
                </points>
            )}
            {isClear && (
                <group position={light}>
                    <mesh><sphereGeometry args={[.16, 12, 12]} /><meshBasicMaterial color={isDay ? (isLow ? "#ffd08a" : "#fff3c4") : "#ece6cf"} /></mesh>
                    <mesh><sphereGeometry args={[.25, 12, 12]} /><meshBasicMaterial color={isDay ? "#ffc46a" : "#dce2f0"} transparent opacity={isDay ? .3 : .12} depthWrite={false} /></mesh>
                </group>
            )}
            <SkyLight conditions={conditions} position={light} />
        </>
    )
}

function SkyLight({ conditions: { phase, weather }, position }: { conditions: Conditions; position: Vector }) {
    const [ambient, ambientStrength, sun, sunStrength] = LIGHTS[phase]
    /* The light stands in front of the scene, so the side one looks at first is lit. */
    return (
        <>
            <ambientLight color={ambient} intensity={ambientStrength * (1 - DARKNESS[weather] * .8)} />
            <directionalLight color={sun} intensity={sunStrength * (1 - GREYNESS[weather])} position={[position[0] * 2, position[1] + 2, 2.5]} />
        </>
    )
}

function Clouds({ conditions: { weather, phase } }: { conditions: Conditions }) {
    const group = useRef<THREE.Group>(null)
    useFrame((_, delta) => { if (group.current && !isReducedMotion()) group.current.rotation.y += delta * .05 })
    const color = weather === "thunder" ? "#747a89" : isWet(weather) ? "#a3abb7" : "#ffffff"
    return (
        <group ref={group}>
            {Array.from({ length: CLOUDS[weather] }, (_, i) => {
                const angle = i * 2.4
                const radius = .35 + random(i + 10) * .85
                return (
                    <group key={i} position={[Math.cos(angle) * radius, .85 + random(i + 20) * .35, Math.sin(angle) * radius]} rotation-y={-angle} scale={.8 + random(i + 30) * .5}>
                        {([[0, 0, 0, .17], [.17, -.03, .02, .12], [-.17, -.03, 0, .13], [.05, .07, .04, .11]] as const).map(([x, y, z, size], part) => (
                            <mesh key={part} position={[x, y, z]} scale={[1, .7, 1]}>
                                <icosahedronGeometry args={[size, 1]} />
                                <meshLambertMaterial color={color} emissive={color} emissiveIntensity={isDarkPhase(phase) ? .04 : .22} flatShading />
                            </mesh>
                        ))}
                    </group>
                )
            })}
        </group>
    )
}

type ParticleKind = "rain" | "drizzle" | "snow" | "leaves" | "fireflies"
const PARTICLES: Record<ParticleKind, { count: number; size: Vector; speed: number; sway: number }> = {
    rain: { count: 170, size: [.012, .13, .012], speed: 2.6, sway: 0 },
    drizzle: { count: 80, size: [.012, .06, .012], speed: 1.3, sway: 0 },
    snow: { count: 190, size: [.028, .028, .028], speed: .22, sway: .07 },
    leaves: { count: 22, size: [.045, .012, .035], speed: .16, sway: .16 },
    fireflies: { count: 16, size: [.026, .026, .026], speed: 0, sway: .12 },
}

/* What falls or drifts through the globe. */
function Particles({ kind, colors }: { kind: ParticleKind; colors: string[] }) {
    const mesh = useRef<THREE.InstancedMesh>(null)
    const { count, size, speed, sway } = PARTICLES[kind]
    const dummy = useMemo(() => new THREE.Object3D(), [])

    useEffect(() => {
        if (!mesh.current) return
        for (let i = 0; i < count; i++) mesh.current.setColorAt(i, new THREE.Color(colors[i % colors.length]))
        if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    }, [count, colors])

    useFrame(({ clock }) => {
        if (!mesh.current) return
        const time = isReducedMotion() ? 4 : clock.elapsedTime
        for (let i = 0; i < count; i++) {
            const angle = random(i + 1) * Math.PI * 2
            const radius = Math.sqrt(random(i + 300)) * 1.62
            const top = Math.min(Math.sqrt(1.85 ** 2 - radius * radius), speed > .2 ? 1.15 : .7)
            const fall = kind === "fireflies" ? .15 + random(i + 700) * .6 : top - GROUND - (random(i + 700) * 9 + time * speed * (.8 + random(i + 900) * .4)) % (top - GROUND)
            dummy.position.set(
                Math.cos(angle) * radius + Math.sin(time * .9 + i) * sway,
                GROUND + fall + (kind === "fireflies" ? Math.sin(time * .7 + i) * .08 : 0),
                Math.sin(angle) * radius + Math.cos(time * .8 + i * 2) * sway,
            )
            dummy.rotation.set(kind === "leaves" ? time + i : 0, i, 0)
            dummy.scale.setScalar(kind === "fireflies" ? Math.max(Math.sin(time * 1.4 + i * 2), 0.001) : 1)
            dummy.updateMatrix()
            mesh.current.setMatrixAt(i, dummy.matrix)
        }
        mesh.current.instanceMatrix.needsUpdate = true
    })

    return (
        <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
            <boxGeometry args={size} />
            <meshBasicMaterial transparent opacity={kind === "rain" || kind === "drizzle" ? .65 : 1} />
        </instancedMesh>
    )
}

function Fog({ phase }: { phase: Phase }) {
    const group = useRef<THREE.Group>(null)
    useFrame((_, delta) => { if (group.current && !isReducedMotion()) group.current.rotation.y -= delta * .07 })
    const color = isDarkPhase(phase) ? "#5d6478" : "#dde2e6"
    return (
        <group ref={group}>
            {Array.from({ length: 24 }, (_, i) => {
                const radius = .3 + random(i + 40) * .9
                return (
                    <mesh key={i} position={[Math.cos(i * 2.4) * radius, GROUND + .12 + random(i + 50) * .75, Math.sin(i * 2.4) * radius]} scale={[1, .22, .8]}>
                        <sphereGeometry args={[.35 + random(i + 60) * .22, 10, 8]} />
                        <meshBasicMaterial color={color} transparent opacity={.32} depthWrite={false} />
                    </mesh>
                )
            })}
        </group>
    )
}

/* One thin bolt now and then, without a flash. */
function Lightning() {
    const group = useRef<THREE.Group>(null)
    useFrame(({ clock }) => {
        if (!group.current) return
        const time = clock.elapsedTime + 8
        group.current.visible = time % 11 < .35
        group.current.rotation.y = random(Math.floor(time / 11)) * Math.PI * 2
    })
    return (
        <group ref={group} visible={false}>
            {([[0, .75, .5], [.07, .5, -.5], [.02, .25, .5], [.09, 0, -.5]] as const).map(([x, y, tilt], i) => (
                <mesh key={i} position={[x, y, -1.15]} rotation-z={tilt}><boxGeometry args={[.03, .3, .03]} /><meshBasicMaterial color="#f6edb8" /></mesh>
            ))}
        </group>
    )
}

function useSignTexture() {
    const texture = useMemo(() => {
        const canvas = document.createElement("canvas")
        canvas.width = 128
        canvas.height = 24
        const ctx = canvas.getContext("2d")!
        ctx.fillStyle = "#7a492f"
        ctx.fillRect(0, 0, 128, 24)
        ctx.fillStyle = "#b0754a"
        ctx.fillRect(0, 0, 128, 2)
        ctx.fillStyle = "#f3d3a0"
        ctx.font = '400 22px "Jersey 10", monospace'
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(CAFE_NAME, 64, 13)
        const result = new THREE.CanvasTexture(canvas)
        result.colorSpace = THREE.SRGBColorSpace
        return result
    }, [])
    useEffect(() => () => texture.dispose(), [texture])
    return texture
}

function CafeHouse({ conditions }: { conditions: Conditions }) {
    const sign = useSignTexture()
    const { phase, weather } = conditions
    const isLit = isDarkPhase(phase) || phase === "sunset" || GREYNESS[weather] > .7
    const pane = isLit ? "#ffcf6e" : "#33475a"
    const glow = isLit ? .85 : 0
    return (
        <group position={[0, GROUND, -.35]}>
            <Block size={[1.3, .1, .95]} color="#6d6a68" position={[0, .05, 0]} />
            <Block size={[1.2, .62, .8]} color="#94785a" position={[0, .4, 0]} />
            <Block size={[1.24, .13, .84]} color="#47593f" position={[0, .72, 0]} />
            {/* Roof: a four-sided cone, stretched to the footprint. */}
            <group position={[0, 1, 0]} scale={[1.45, 1, 1]}>
                <Cone radius={.72} height={.46} sides={4} color="#cf6f52" rotation-y={Math.PI / 4} />
                {isSnowy(conditions) && <Cone radius={.52} height={.33} sides={4} color={SNOW} position={[0, .09, 0]} rotation-y={Math.PI / 4} />}
            </group>
            <Block size={[.13, .36, .13]} color="#8a5545" position={[.38, 1.08, -.1]} />
            {isSnowy(conditions) && <Block size={[.16, .04, .16]} color={SNOW} position={[.38, 1.28, -.1]} />}
            {/* Front */}
            <Block size={[.34, .5, .04]} color="#6b3e29" position={[-.28, .35, .4]} />
            <Block size={[.1, .3, .02]} color={pane} glow={glow} position={[-.36, .4, .425]} />
            <Block size={[.1, .3, .02]} color={pane} glow={glow} position={[-.2, .4, .425]} />
            <Block size={[.44, .32, .04]} color="#6b3e29" position={[.27, .42, .4]} />
            <Block size={[.17, .24, .02]} color={pane} glow={glow} position={[.17, .42, .425]} />
            <Block size={[.17, .24, .02]} color={pane} glow={glow} position={[.37, .42, .425]} />
            <mesh position={[.05, .725, .45]}>
                <boxGeometry args={[.8, .15, .04]} />
                <meshLambertMaterial map={sign} emissive="#ffffff" emissiveMap={sign} emissiveIntensity={isDarkPhase(phase) ? .35 : 0} />
            </mesh>
            {/* Side and back windows */}
            {([[.605, 0, Math.PI / 2], [-.605, 0, Math.PI / 2], [0, -.405, 0]] as const).map(([x, z, turn]) => (
                <group key={x} position={[x, .42, z]} rotation-y={turn}>
                    <Block size={[.36, .3, .03]} color="#6b3e29" />
                    <Block size={[.13, .22, .05]} color={pane} glow={glow} position={[-.08, 0, 0]} />
                    <Block size={[.13, .22, .05]} color={pane} glow={glow} position={[.08, 0, 0]} />
                </group>
            ))}
        </group>
    )
}

function LeafTree({ conditions, position, size }: { conditions: Conditions; position: Vector; size: number }) {
    const leaves = SEASON[conditions.season].leaves
    return (
        <group position={position} scale={size}>
            <Block size={[.1, .6, .1]} color="#5a3d2e" position={[0, .3, 0]} />
            {leaves.length > 0 ? (
                <>
                    <Ball radius={.27} color={leaves[1]} position={[0, .78, 0]} />
                    <Ball radius={.2} color={leaves[0]} position={[.2, .64, .06]} />
                    <Ball radius={.19} color={leaves[0]} position={[-.19, .66, -.05]} />
                    <Ball radius={.17} color={leaves[2]} position={[.04, .95, .07]} />
                    {conditions.weather === "snow" && <Ball radius={.16} color={SNOW} position={[.02, 1.04, 0]} scale={[1.2, .5, 1.2]} />}
                </>
            ) : ([[.13, .68, 0, -.7], [-.13, .74, 0, .7], [0, .82, .1, 0], [.05, .9, -.05, -.25]] as const).map(([x, y, z, tilt], i) => (
                <group key={i} position={[x, y, z]} rotation={[z * 5, 0, tilt]}>
                    <Block size={[.045, .36, .045]} color="#5a3d2e" />
                    <Block size={[.06, .05, .06]} color={SNOW} position={[0, .18, 0]} />
                </group>
            ))}
        </group>
    )
}

function FirTree({ isSnowy, position, size }: { isSnowy: boolean; position: Vector; size: number }) {
    return (
        <group position={position} scale={size}>
            <Block size={[.09, .2, .09]} color="#5a3d2e" position={[0, .1, 0]} />
            {([[.32, .4, .36], [.25, .36, .6], [.17, .32, .83]] as const).map(([radius, height, y]) => (
                <group key={y} position={[0, y, 0]}>
                    <Cone radius={radius} height={height} color="#34694a" />
                    {isSnowy && <Cone radius={radius * .62} height={height * .62} color={SNOW} position={[0, height * .2, 0]} />}
                </group>
            ))}
        </group>
    )
}

function Cat({ color, eyes, position, turn }: { color: string; eyes: string; position: Vector; turn: number }) {
    const tail = useRef<THREE.Group>(null)
    useFrame(({ clock }) => { if (tail.current && !isReducedMotion()) tail.current.rotation.z = Math.sin(clock.elapsedTime * 1.6 + turn) * .35 })
    return (
        <group position={position} rotation-y={turn} scale={1.15}>
            <Block size={[.11, .15, .12]} color={color} position={[0, .075, 0]} />
            <Block size={[.13, .11, .11]} color={color} position={[0, .19, .02]} />
            <Block size={[.035, .05, .03]} color={color} position={[-.045, .26, .02]} />
            <Block size={[.035, .05, .03]} color={color} position={[.045, .26, .02]} />
            <Block size={[.022, .026, .01]} color={eyes} glow={.4} position={[-.032, .2, .078]} />
            <Block size={[.022, .026, .01]} color={eyes} glow={.4} position={[.032, .2, .078]} />
            <group ref={tail} position={[0, .03, -.07]}><Block size={[.03, .17, .03]} color={color} position={[0, .08, 0]} /></group>
        </group>
    )
}

/* A small extra for every season. */
function SeasonProp({ season }: { season: Conditions["season"] }) {
    if (season === "winter") {
        return (
            <group position={[-.72, GROUND, .72]} rotation-y={-.3}>
                <Ball radius={.16} color={SNOW} position={[0, .13, 0]} />
                <Ball radius={.115} color={SNOW} position={[0, .34, 0]} />
                <Ball radius={.085} color={SNOW} position={[0, .5, 0]} />
                <Cone radius={.02} height={.1} color="#e08a3c" position={[0, .5, .11]} rotation-x={Math.PI / 2} />
                <Block size={[.02, .02, .01]} color="#2c1a16" position={[-.03, .53, .078]} />
                <Block size={[.02, .02, .01]} color="#2c1a16" position={[.03, .53, .078]} />
                <Block size={[.17, .035, .17]} color="#b8513b" position={[0, .425, 0]} />
                <Block size={[.16, .02, .16]} color="#33303a" position={[0, .575, 0]} />
                <Block size={[.1, .1, .1]} color="#33303a" position={[0, .63, 0]} />
            </group>
        )
    }
    if (season === "autumn") {
        return (
            <group position={[-.72, GROUND, .72]}>
                {([[0, 0, 1], [.24, .1, .7], [-.12, .22, .6]] as const).map(([x, z, size]) => (
                    <group key={x} position={[x, .1 * size, z]} scale={size}>
                        <Ball radius={.14} color="#d9702c" scale={[1, .78, 1]} />
                        <Block size={[.03, .07, .03]} color="#54623c" position={[0, .13, 0]} />
                    </group>
                ))}
            </group>
        )
    }
    if (season === "summer") {
        return (
            <group position={[-.72, GROUND, .72]}>
                <Block size={[.03, .62, .03]} color="#e6d9bd" position={[0, .31, 0]} />
                <Cone radius={.33} height={.17} sides={8} color="#c66b5d" position={[0, .64, 0]} />
                <Cone radius={.17} height={.09} sides={8} color="#f3e3c4" position={[0, .69, 0]} />
                <Block size={[.26, .03, .26]} color="#b0754a" position={[0, .22, 0]} />
                <Block size={[.05, .05, .05]} color="#f0e8dc" position={[.07, .26, .05]} />
            </group>
        )
    }
    return (
        <group position={[-.72, GROUND, .72]}>
            {Array.from({ length: 11 }, (_, i) => (
                <group key={i} position={[(random(i + 5) - .5) * .6, 0, (random(i + 25) - .5) * .45]}>
                    <Block size={[.015, .12, .015]} color="#4f8a45" position={[0, .06, 0]} />
                    <Block size={[.05, .055, .05]} color={["#e2607a", "#f2c84b", "#b58adb", "#f8f0e4"][i % 4]} position={[0, .14, 0]} />
                </group>
            ))}
        </group>
    )
}

function Ground({ conditions }: { conditions: Conditions }) {
    const { season, weather } = conditions
    const snowy = isSnowy(conditions)
    const { grass, specks } = SEASON[season]
    return (
        <>
            <mesh position={[0, GROUND, 0]} rotation-x={-Math.PI / 2}>
                <circleGeometry args={[Math.sqrt(1.97 ** 2 - GROUND ** 2), 40]} />
                <meshLambertMaterial color={snowy ? SNOW : grass} />
            </mesh>
            {/* The earth below, visible through the glass above the base. */}
            <mesh>
                <sphereGeometry args={[1.97, 40, 12, 0, Math.PI * 2, Math.acos(GROUND / 1.97), Math.PI / 5]} />
                <meshLambertMaterial color={snowy ? "#d5e0e8" : "#6b4b35"} />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => (
                <Block key={i} size={[.3 - (i % 2) * .05, .03, .17]} color={snowy ? "#b9c4cd" : "#b39a7c"} position={[-.28 + Math.sin(i) * .05, GROUND + .01, .28 + i * .24]} />
            ))}
            {Array.from({ length: 46 }, (_, i) => {
                const angle = random(i + 70) * Math.PI * 2
                const radius = .75 + random(i + 130) * 1
                return <Block key={i} size={[.04, .03, .04]} color={weather === "snow" ? "#ffffff" : specks[i % specks.length]} position={[Math.cos(angle) * radius, GROUND + .01, Math.sin(angle) * radius]} />
            })}
        </>
    )
}

function Lamp({ isLit }: { isLit: boolean }) {
    return (
        <group position={[.72, GROUND, .78]}>
            <Block size={[.1, .05, .1]} color="#33303a" position={[0, .025, 0]} />
            <Block size={[.035, .72, .035]} color="#33303a" position={[0, .36, 0]} />
            <Block size={[.11, .13, .11]} color={isLit ? "#ffd98a" : "#cfd6d4"} glow={isLit ? 1 : 0} position={[0, .77, 0]} />
            <Block size={[.15, .03, .15]} color="#33303a" position={[0, .85, 0]} />
            {isLit && <pointLight color="#ffb95e" intensity={2.2} distance={2.4} position={[0, .77, .1]} />}
        </group>
    )
}

const GLASS = {
    vertexShader: `
        varying vec3 vNormal; varying vec3 vView;
        void main() {
            vec4 position4 = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal); vView = normalize(-position4.xyz);
            gl_Position = projectionMatrix * position4;
        }`,
    fragmentShader: `
        varying vec3 vNormal; varying vec3 vView;
        void main() {
            float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 3.0);
            float shine = step(0.965, dot(vNormal, normalize(vec3(-0.55, 0.6, 0.58)))) * 0.38
                + step(0.996, dot(vNormal, normalize(vec3(-0.25, 0.78, 0.57)))) * 0.38;
            gl_FragColor = vec4(vec3(0.88, 0.95, 1.0), min(rim * 0.6 + shine, 0.8));
        }`,
}

function GlassAndBase() {
    return (
        <>
            <mesh renderOrder={10}>
                <sphereGeometry args={[2, 48, 48]} />
                <shaderMaterial args={[GLASS]} transparent depthWrite={false} />
            </mesh>
            {/* The base has its own lights, so it looks the same in every weather. */}
            {([[1.72, 1.86, .22, -1.13, "#b0754a"], [1.95, 2.1, .52, -1.5, "#7a492f"], [2.18, 2.18, .14, -1.83, "#4a2b20"]] as const).map(([top, bottom, height, y, color]) => (
                <mesh key={y} position={[0, y, 0]}>
                    <cylinderGeometry args={[top, bottom, height, 32]} />
                    <meshLambertMaterial color={color} emissive={color} emissiveIntensity={.25} />
                </mesh>
            ))}
            {/* Brass plate, bent around the front of the base */}
            <mesh position={[0, -1.5, 0]}>
                <cylinderGeometry args={[2.02, 2.1, .26, 10, 1, true, -.24, .48]} />
                <meshLambertMaterial color="#e8bb62" emissive="#e8bb62" emissiveIntensity={.15} />
            </mesh>
        </>
    )
}

export function GlobeScene({ conditions }: { conditions: Conditions }) {
    const { season, weather, phase } = conditions
    const snowy = isSnowy(conditions)
    const isDry = !isWet(weather) && weather !== "snow" && weather !== "fog"
    const rainColors = useMemo(() => [isDarkPhase(phase) ? "#96acd6" : "#e2edf6"], [phase])
    const snowColors = useMemo(() => ["#ffffff"], [])
    const fireflyColors = useMemo(() => ["#d6ec7a"], [])

    return (
        /* Rendered small and scaled up, so the scene keeps the pixel look of the café. */
        <Canvas className="globe-canvas" flat dpr={.45} resize={{ offsetSize: true }} camera={{ fov: 42 }} gl={{ alpha: true, antialias: false }}>
            <FitCamera />
            <Controls />
            <Sky conditions={conditions} />
            <Clouds conditions={conditions} />
            <Ground conditions={conditions} />
            <CafeHouse conditions={conditions} />
            <LeafTree conditions={conditions} position={[1.18, GROUND, -.1]} size={1} />
            <LeafTree conditions={conditions} position={[-1.2, GROUND, -.05]} size={.85} />
            <FirTree isSnowy={snowy} position={[-.85, GROUND, -1.05]} size={1} />
            <FirTree isSnowy={snowy} position={[.75, GROUND, -1.15]} size={.8} />
            <SeasonProp season={season} />
            <Lamp isLit={isDarkPhase(phase) || phase === "sunset" || weather === "thunder" || weather === "fog"} />
            <Cat color="#f3eadb" eyes="#5f9fc4" position={[.08, GROUND, .55]} turn={.1} />
            <Cat color="#34303a" eyes="#e9b949" position={[.36, GROUND, .68]} turn={-.25} />

            {(weather === "rain" || weather === "thunder") && <Particles key="rain" kind="rain" colors={rainColors} />}
            {weather === "drizzle" && <Particles key="drizzle" kind="drizzle" colors={rainColors} />}
            {weather === "snow" && <Particles key="snow" kind="snow" colors={snowColors} />}
            {isDry && (season === "spring" || season === "autumn") && <Particles key="leaves" kind="leaves" colors={SEASON[season].leaves} />}
            {isDry && season === "summer" && isDarkPhase(phase) && <Particles key="fireflies" kind="fireflies" colors={fireflyColors} />}
            {weather === "fog" && <Fog phase={phase} />}
            {weather === "thunder" && <Lightning />}
            <GlassAndBase />
        </Canvas>
    )
}
