import { Environment, Lightformer } from '@react-three/drei'

/**
 * Iluminação de estúdio feita localmente (sem HDR externo):
 * softbox grande em cima, tiras laterais brancas e um contra-luz lilás
 * que desenha o contorno do copo e do açaí.
 */
export function Studio({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4 * intensity} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={1.6 * intensity} position={[-5, 1.5, 2]} rotation-y={Math.PI / 2} scale={[2, 7, 1]} />
        <Lightformer form="rect" intensity={1.2 * intensity} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[1.4, 7, 1]} />
        <Lightformer form="ring" color="#c7a5f0" intensity={2.2 * intensity} position={[3, 3, -5]} scale={4} />
        <Lightformer form="rect" color="#8b4bd6" intensity={1.2 * intensity} position={[0, -3, -4]} scale={[8, 2, 1]} />
      </Environment>
      <ambientLight intensity={0.25 * intensity} />
      <directionalLight position={[-3.5, 6, 5]} intensity={2.2 * intensity} color="#fff6ef" />
      <directionalLight position={[4, 2.5, -4]} intensity={2.6 * intensity} color="#d9b8ff" />
      <pointLight position={[0, 5, 3]} intensity={6 * intensity} distance={12} color="#ffffff" />
    </>
  )
}
