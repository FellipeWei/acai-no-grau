/**
 * Estado compartilhado entre a timeline GSAP (DOM) e a cena 3D.
 * GSAP anima estes números; a cena lê a cada frame.
 */
export const intro = {
  /** 0 → copo abaixo da tela, 1 → posição final. */
  rise: 0,
  /** 0 → ingredientes escondidos, 1 → todos visíveis. */
  items: 0,
}

export const pointer = { x: 0, y: 0 }

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    },
    { passive: true },
  )
}
