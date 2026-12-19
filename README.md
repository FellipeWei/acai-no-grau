# Açaí no Grau · site

Site da açaiteria com hero 3D (Three.js / React Three Fiber), combos, montador de açaí, cardápio de complementos e sacola com pedido pelo WhatsApp.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera a pasta dist/ para publicar
```

Use `?motion=full` na URL para forçar as animações num computador com "reduzir movimento" ligado.

## Onde editar

| O quê | Arquivo |
|---|---|
| WhatsApp, horários, Instagram, cidade | `src/data/store.ts` |
| Tamanhos, bases, complementos, preços e limites | `src/data/menu.ts` |
| Combos (nome, descrição, preço, ingredientes do render) | `src/data/menu.ts` → `combos` |
| Taxa de entrega | `src/state/cart.tsx` → `DELIVERY_FEE` |
| Texto da mensagem do WhatsApp | `src/lib/whatsapp.ts` |
| Logo | `public/brand/logo.png` |
| Cores e fontes | `src/styles/global.css` (`:root`) |

Os preços vieram do cardápio digital da loja (ola.click) e são dados de exemplo: confira antes de publicar.

## Como o 3D funciona

- `src/three/ingredients.ts`: cada complemento é geometria procedural (morango, banana, granola, Bis…).
- `src/three/cup.ts`: monta o copo (camadas, domo, redemoinho, caldas, gotas de condensação, selo).
- `src/three/HeroScene.tsx`: cena do topo (flutuação, mouse, arrastar para girar).
- `src/three/BuilderScene.tsx`: copo ao vivo do "Monte seu açaí".
- `src/three/snapshots.ts`: renderiza as imagens dos cards uma vez, fora da tela.

Para trocar um render por foto real, substitua o `<Render …/>` do componente por `<img src="/fotos/arquivo.jpg">`.
