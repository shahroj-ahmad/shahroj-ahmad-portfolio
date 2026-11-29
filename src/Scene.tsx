import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sphere, Torus } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, type Group, type Mesh, Vector3 } from "three";

type PulseEdge = { from: Vector3; to: Vector3 };

const neuronHomes = [
  new Vector3(-0.64, 0.34, 0.04),
  new Vector3(0.66, 0.26, -0.18),
  new Vector3(-0.15, -0.57, -0.15),
  new Vector3(0.24, 0.79, 0.08),
];

function makeNetwork(mobile: boolean) {
  const linePositions: number[] = [];
  const junctions: number[] = [];
  const pulseEdges: PulseEdge[] = [];
  let seed = 53;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const primaryBranches = mobile ? 4 : 7;
  const branchDepth = mobile ? 1 : 2;

  const growBranch = (start: Vector3, initialDirection: Vector3, length: number, depth: number) => {
    let current = start.clone();
    const direction = initialDirection.clone().normalize();
    const steps = mobile ? 4 : 6;
    for (let step = 0; step < steps; step++) {
      direction.add(new Vector3((random() - 0.5) * 0.24, (random() - 0.5) * 0.24, (random() - 0.5) * 0.24)).normalize();
      const next = current.clone().addScaledVector(direction, length / steps);
      linePositions.push(current.x, current.y, current.z, next.x, next.y, next.z);
      if (pulseEdges.length < (mobile ? 8 : 18) && (step + depth) % 3 === 0) pulseEdges.push({ from: current.clone(), to: next.clone() });
      current = next;
    }
    junctions.push(current.x, current.y, current.z);
    if (depth > 0) {
      for (const side of [-1, 1]) {
        const branchDirection = direction.clone().add(new Vector3(side * (0.42 + random() * 0.22), (random() - 0.5) * 0.6, (random() - 0.5) * 0.7)).normalize();
        growBranch(current, branchDirection, length * (0.58 + random() * 0.08), depth - 1);
      }
    }
  };

  neuronHomes.forEach((soma, neuronIndex) => {
    for (let branch = 0; branch < primaryBranches; branch++) {
      const polar = Math.acos(1 - 2 * (branch + 0.5) / primaryBranches);
      const azimuth = branch * 2.4 + neuronIndex * 1.1;
      const direction = new Vector3(Math.sin(polar) * Math.cos(azimuth), Math.cos(polar), Math.sin(polar) * Math.sin(azimuth));
      growBranch(soma.clone().addScaledVector(direction, 0.13), direction, 0.34 + random() * 0.11, branchDepth);
    }
  });

  // Axons bridge nearby cell bodies, tying the individual branching neurons together.
  neuronHomes.forEach((home, index) => {
    const target = neuronHomes[(index + 1) % neuronHomes.length];
    const mid = home.clone().lerp(target, 0.5).add(new Vector3(0, index % 2 ? 0.2 : -0.18, 0.16));
    const divisions = mobile ? 7 : 11;
    let previous = home.clone();
    for (let step = 1; step <= divisions; step++) {
      const t = step / divisions;
      const next = home.clone().multiplyScalar((1 - t) ** 2).addScaledVector(mid, 2 * (1 - t) * t).addScaledVector(target, t * t);
      linePositions.push(previous.x, previous.y, previous.z, next.x, next.y, next.z);
      if (step % 2 === 0 && pulseEdges.length < (mobile ? 8 : 18)) pulseEdges.push({ from: previous.clone(), to: next.clone() });
      previous = next;
    }
  });

  const cables = new BufferGeometry();
  cables.setAttribute("position", new Float32BufferAttribute(linePositions, 3));
  const nodes = new BufferGeometry();
  nodes.setAttribute("position", new Float32BufferAttribute(junctions, 3));
  return { cables, nodes, pulseEdges };
}

function SignalPulses({ edges }: { edges: PulseEdge[] }) {
  const group = useRef<Group>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    if (!group.current) return;
    elapsed.current += delta;
    group.current.children.forEach((pulse, index) => {
      const edge = edges[index % edges.length];
      const phase = (elapsed.current * (0.34 + (index % 4) * 0.06) + index / edges.length) % 1;
      pulse.position.lerpVectors(edge.from, edge.to, phase);
    });
  });
  return <group ref={group}>{edges.map((_, index) => <mesh key={index}><sphereGeometry args={[index % 4 === 0 ? 0.025 : 0.016, 8, 8]} /><meshBasicMaterial color={index % 3 === 0 ? "#e9d9ff" : "#62f6ff"} toneMapped={false} /></mesh>)}</group>;
}

function NeuralCore() {
  const group = useRef<Group>(null);
  const mobile = useMemo(() => window.matchMedia("(max-width: 680px)").matches, []);
  const network = useMemo(() => makeNetwork(mobile), [mobile]);
  const somaRefs = useRef<(Mesh | null)[]>([]);
  useFrame(({ pointer }) => {
    if (!group.current) return;
    group.current.rotation.y += (pointer.x * 0.2 - group.current.rotation.y) * 0.018;
    group.current.rotation.x += (-pointer.y * 0.14 - group.current.rotation.x) * 0.018;
    somaRefs.current.forEach((soma, index) => {
      if (soma) soma.scale.setScalar(1 + Math.sin(performance.now() * 0.0015 + index * 1.7) * 0.035);
    });
  });

  return <group ref={group}>
    <Float speed={0.55} rotationIntensity={0.035} floatIntensity={0.08}>
      <Sphere args={[0.44, 32, 32]}><meshBasicMaterial color="#4f2588" transparent opacity={0.1} depthWrite={false} /></Sphere>
      <Torus args={[1.54, 0.008, 6, 112]} rotation={[0.9, 0.2, 0.35]}><meshBasicMaterial color="#00e5ff" transparent opacity={0.26} /></Torus>
      <Torus args={[1.68, 0.006, 6, 112]} rotation={[1.18, 0.1, -0.4]}><meshBasicMaterial color="#a77bff" transparent opacity={0.23} /></Torus>
      <lineSegments geometry={network.cables}><lineBasicMaterial color="#9e6df0" transparent opacity={0.53} blending={AdditiveBlending} depthWrite={false} /></lineSegments>
      <lineSegments geometry={network.cables}><lineBasicMaterial color="#54eaf7" transparent opacity={0.15} blending={AdditiveBlending} depthWrite={false} /></lineSegments>
      <points geometry={network.nodes}><pointsMaterial color="#9defff" size={0.035} transparent opacity={0.58} sizeAttenuation blending={AdditiveBlending} depthWrite={false} /></points>
      {neuronHomes.map((home, index) => <group key={index} position={home.toArray()}>
        <mesh ref={(mesh) => { somaRefs.current[index] = mesh; }}>
          <sphereGeometry args={[0.105, 24, 24]} />
          <meshStandardMaterial color={index % 2 ? "#3e83a8" : "#7650a8"} emissive={index % 2 ? "#126e91" : "#622da5"} emissiveIntensity={1.25} roughness={0.28} metalness={0.22} />
        </mesh>
        <mesh><sphereGeometry args={[0.036, 16, 16]} /><meshBasicMaterial color="#f2eaff" toneMapped={false} /></mesh>
      </group>)}
      <SignalPulses edges={network.pulseEdges} />
    </Float>
  </group>;
}

export default function Scene() {
  return <Canvas camera={{ position: [0, 0, 5.8], fov: 38 }} dpr={[1, 1.35]} gl={{ alpha: true, antialias: true }}>
    <ambientLight intensity={0.55} /><pointLight position={[2, 2, 3]} color="#a56cff" intensity={18} /><pointLight position={[-3, -2, 1]} color="#00dfff" intensity={11} />
    <Suspense fallback={null}><NeuralCore /></Suspense>
  </Canvas>;
}
