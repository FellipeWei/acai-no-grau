/**
 * CARDÁPIO — dados de demonstração baseados no cardápio digital da loja.
 * Tudo aqui é editável: nomes, descrições, preços e limites.
 * Os preços são em reais (número). Confira com a loja antes de publicar.
 */
import type { VisualKey } from '../three/ingredients'
import type { Vessel } from '../three/cup'

export type Size = {
  id: string
  label: string
  ml: number
  price: number
  /** Escala do recipiente 3D no montador. */
  scale: number
  /** Copo ou pote (o de 1 litro vem em pote, como na loja). */
  vessel: Vessel
}

export const sizes: Size[] = [
  { id: '300', label: 'Copo 300 ml', ml: 300, price: 12, scale: 0.84, vessel: 'copo' },
  { id: '500', label: 'Copo 500 ml', ml: 500, price: 18, scale: 0.94, vessel: 'copo' },
  { id: '700', label: 'Copo 700 ml', ml: 700, price: 22, scale: 1.02, vessel: 'copo' },
  { id: '1000', label: 'Pote 1 litro', ml: 1000, price: 33, scale: 1.0, vessel: 'pote' },
]

export type BaseId = 'tradicional' | 'ninho' | 'morango'

export type Base = {
  id: BaseId
  name: string
  description: string
  price: number
}

export const bases: Base[] = [
  { id: 'tradicional', name: 'Açaí tradicional', description: 'Puro, encorpado, batido na hora.', price: 0 },
  { id: 'ninho', name: 'Açaí com creme de ninho', description: 'Camadas de açaí e creme de leite ninho.', price: 5 },
  { id: 'morango', name: 'Açaí com morango', description: 'Camadas de açaí e mousse de morango.', price: 4 },
]

export type CategoryId = 'frutas' | 'cremes' | 'chocolates' | 'crocantes' | 'caldas'

export const categories: { id: CategoryId; name: string; blurb: string }[] = [
  { id: 'frutas', name: 'Frutas', blurb: 'Cortadas no dia.' },
  { id: 'cremes', name: 'Cremes', blurb: 'Mousses e cremes da casa.' },
  { id: 'chocolates', name: 'Chocolates e doces', blurb: 'Para quem gosta de exagero.' },
  { id: 'crocantes', name: 'Crocantes', blurb: 'A textura que faltava.' },
  { id: 'caldas', name: 'Caldas', blurb: 'Por cima de tudo.' },
]

/**
 * Grupos de escolha do "Monte do seu jeito", como no cardápio da loja:
 * - coberturas: até 2 inclusas
 * - complementos: até 4 inclusos
 * - frutas: até 2 inclusas
 * - acrescimos: até 2, cobrados à parte
 */
export type GroupId = 'coberturas' | 'complementos' | 'frutas' | 'acrescimos'

export const groups: { id: GroupId; name: string; hint: string; max: number }[] = [
  { id: 'complementos', name: 'Complementos', hint: 'Até 4 inclusos', max: 4 },
  { id: 'frutas', name: 'Frutas', hint: 'Até 2 inclusas', max: 2 },
  { id: 'coberturas', name: 'Coberturas', hint: 'Até 2 inclusas', max: 2 },
  { id: 'acrescimos', name: 'Acréscimos', hint: 'Até 2, cobrados à parte', max: 2 },
]

export type Topping = {
  id: string
  name: string
  description: string
  group: GroupId
  category: CategoryId
  /** Preço extra. 0 = incluso dentro do limite do grupo. */
  price: number
  visual: VisualKey
}

export const toppings: Topping[] = [
  // Complementos (inclusos)
  { id: 'leite-po', name: 'Leite em pó', description: 'Fininho, derrete no açaí gelado.', group: 'complementos', category: 'cremes', price: 0, visual: 'leitePo' },
  { id: 'pacoca', name: 'Paçoca', description: 'Esfarelada por cima, do jeito mineiro.', group: 'complementos', category: 'crocantes', price: 0, visual: 'pacoca' },
  { id: 'disquete', name: 'Disquete', description: 'Confete de chocolate colorido.', group: 'complementos', category: 'chocolates', price: 0, visual: 'disquete' },
  { id: 'amendoim', name: 'Amendoim granulado', description: 'Torrado e picado.', group: 'complementos', category: 'crocantes', price: 0, visual: 'amendoim' },
  { id: 'chocobol', name: 'Chocobol', description: 'Bolinhas crocantes de chocolate.', group: 'complementos', category: 'chocolates', price: 0, visual: 'chocobol' },
  { id: 'sucrilhos', name: 'Sucrilhos', description: 'Flocos de milho açucarados.', group: 'complementos', category: 'crocantes', price: 0, visual: 'sucrilhos' },
  { id: 'cereal-ball', name: 'Cereal ball', description: 'Bolinhas de cereal maltado.', group: 'complementos', category: 'crocantes', price: 0, visual: 'cerealBall' },
  { id: 'granulado', name: 'Granulado', description: 'Chocolate granulado clássico.', group: 'complementos', category: 'chocolates', price: 0, visual: 'granulado' },
  { id: 'granola', name: 'Granola', description: 'Aveia, mel e castanhas tostadas.', group: 'complementos', category: 'crocantes', price: 0, visual: 'granola' },
  { id: 'jujuba', name: 'Jujuba', description: 'Goma colorida e macia.', group: 'complementos', category: 'chocolates', price: 0, visual: 'jujuba' },
  // Frutas (inclusas)
  { id: 'banana', name: 'Banana', description: 'Em rodelas, bem madura.', group: 'frutas', category: 'frutas', price: 0, visual: 'banana' },
  { id: 'uva', name: 'Uva', description: 'Verde, sem semente.', group: 'frutas', category: 'frutas', price: 0, visual: 'uva' },
  { id: 'manga', name: 'Manga', description: 'Em cubos, doce e gelada.', group: 'frutas', category: 'frutas', price: 0, visual: 'manga' },
  { id: 'morango', name: 'Morango', description: 'Fresco, cortado ao meio.', group: 'frutas', category: 'frutas', price: 0, visual: 'morango' },
  // Coberturas (inclusas)
  { id: 'calda-chocolate', name: 'Calda de chocolate', description: 'Escorrendo pelo copo.', group: 'coberturas', category: 'caldas', price: 0, visual: 'caldaChocolate' },
  { id: 'calda-morango', name: 'Calda de morango', description: 'Vermelha e brilhante.', group: 'coberturas', category: 'caldas', price: 0, visual: 'caldaMorango' },
  { id: 'leite-condensado', name: 'Leite condensado', description: 'O fio que não pode faltar.', group: 'coberturas', category: 'caldas', price: 0, visual: 'leiteCondensado' },
  { id: 'caramelo', name: 'Caramelo', description: 'Dourado, com fundo tostado.', group: 'coberturas', category: 'caldas', price: 0, visual: 'caramelo' },
  // Acréscimos (pagos)
  { id: 'bis', name: 'Bis', description: 'Wafer com chocolate, em pedaços.', group: 'acrescimos', category: 'chocolates', price: 2, visual: 'bis' },
  { id: 'mousse-morango', name: 'Mousse de morango', description: 'Aerado e rosado.', group: 'acrescimos', category: 'cremes', price: 4, visual: 'mousseMorango' },
  { id: 'mousse-maracuja', name: 'Mousse de maracujá', description: 'Azedinho na medida.', group: 'acrescimos', category: 'cremes', price: 4, visual: 'mousseMaracuja' },
  { id: 'creme-pacoca', name: 'Creme de paçoca', description: 'Cremoso, com pedacinhos.', group: 'acrescimos', category: 'cremes', price: 5, visual: 'cremePacoca' },
  { id: 'creme-ninho', name: 'Creme ninho', description: 'Leite em pó virado creme.', group: 'acrescimos', category: 'cremes', price: 5, visual: 'cremeNinho' },
  { id: 'creme-avela', name: 'Creme de avelã', description: 'Chocolate com avelã, generoso.', group: 'acrescimos', category: 'cremes', price: 6, visual: 'cremeAvela' },
]

export const toppingById = Object.fromEntries(toppings.map((t) => [t.id, t])) as Record<string, Topping>

export type Combo = {
  id: string
  name: string
  description: string
  sizeLabel: string
  price: number
  /** Ingredientes visíveis no render 3D e na descrição. */
  items: string[]
  visuals: VisualKey[]
  base: BaseId
  badge?: string
  /** Recipiente do render (padrão: copo). */
  vessel?: Vessel
}

export const combos: Combo[] = [
  {
    id: 'no-grau',
    name: 'No Grau, sabor da casa',
    description: 'O preferido de quem já conhece: chocolate, paçoca e crocância por cima.',
    sizeLabel: 'Copo 300 ml',
    price: 12,
    items: ['Açaí', 'Leite em pó', 'Calda de chocolate', 'Paçoca', 'Cereal ball', 'Bis'],
    visuals: ['caldaChocolate', 'pacoca', 'cerealBall', 'bis', 'leitePo'],
    base: 'tradicional',
    badge: 'Da casa',
  },
  {
    id: 'motor-de-arranque',
    name: 'Motor de arranque',
    description: 'Morango em dobro, chocolate branco e amendoim para acelerar.',
    sizeLabel: 'Copo 300 ml',
    price: 15,
    items: ['Açaí', 'Mousse de morango', 'Chocolate branco', 'Leite em pó', 'Amendoim', 'Morango'],
    visuals: ['mousseMorango', 'morango', 'amendoim', 'leitePo', 'leiteCondensado'],
    base: 'morango',
  },
  {
    id: 'revisao-no-grau',
    name: 'Revisão no grau',
    description: 'Maracujá e avelã lado a lado, com amendoim e Bis.',
    sizeLabel: 'Copo 300 ml',
    price: 15,
    items: ['Açaí', 'Mousse de maracujá', 'Creme de avelã', 'Amendoim', 'Bis'],
    visuals: ['mousseMaracuja', 'cremeAvela', 'amendoim', 'bis'],
    base: 'tradicional',
  },
  {
    id: 'especial-do-grau',
    name: 'Especial do grau',
    description: 'Açaí com mousse de morango, leite em pó e morango fresco.',
    sizeLabel: 'Copo 300 ml',
    price: 14,
    items: ['Açaí', 'Mousse de morango', 'Leite em pó', 'Morango'],
    visuals: ['mousseMorango', 'morango', 'leitePo'],
    base: 'morango',
  },
  {
    id: 'turbinado',
    name: 'Turbinado no grau',
    description: 'Creme de paçoca e banana: o clássico mineiro no copo.',
    sizeLabel: 'Copo 300 ml',
    price: 14,
    items: ['Açaí', 'Creme de paçoca', 'Banana'],
    visuals: ['cremePacoca', 'banana', 'pacoca'],
    base: 'tradicional',
  },
  {
    id: 'combo-turbo',
    name: 'Combo turbo',
    description: 'Maracujá, banana e leite em pó, leve e refrescante.',
    sizeLabel: 'Copo 300 ml',
    price: 14,
    items: ['Açaí', 'Mousse de maracujá', 'Leite em pó', 'Banana'],
    visuals: ['mousseMaracuja', 'banana', 'leitePo'],
    base: 'tradicional',
  },
  {
    id: 'combo-cg-99',
    name: 'Combo CG 99',
    description: 'Dois mousses, morango e maracujá, sobre leite em pó.',
    sizeLabel: 'Copo 300 ml',
    price: 14,
    items: ['Açaí', 'Leite em pó', 'Mousse de maracujá', 'Mousse de morango'],
    visuals: ['mousseMaracuja', 'mousseMorango', 'leitePo'],
    base: 'tradicional',
  },
  {
    id: 'mini-grau',
    name: 'Mini grau',
    description: 'Leite condensado, paçoca e banana. Simples e certeiro.',
    sizeLabel: 'Copo 300 ml',
    price: 12,
    items: ['Açaí', 'Leite condensado', 'Paçoca', 'Banana'],
    visuals: ['leiteCondensado', 'pacoca', 'banana'],
    base: 'tradicional',
  },
]

/**
 * Produtos especiais, em destaque acima dos combos.
 * Preços do cardápio digital: Açaí na Lata R$ 17,50 e Pote 1 L R$ 33,00.
 */
export const specials: Combo[] = [
  {
    id: 'acai-na-lata',
    name: 'Açaí na lata',
    description: 'Camadas de açaí e creme de ninho numa lata transparente e lacrada. Pega, abre e leva para onde quiser.',
    sizeLabel: 'Lata individual',
    price: 17.5,
    items: ['Açaí', 'Creme de ninho'],
    visuals: [],
    base: 'ninho',
    badge: 'Novidade',
    vessel: 'lata',
  },
  {
    id: 'pote-1-litro',
    name: 'Pote de 1 litro',
    description: 'A porção para dividir: açaí bem servido com banana, morango, granola e leite em pó.',
    sizeLabel: 'Pote 1 litro',
    price: 33,
    items: ['Açaí', 'Banana', 'Morango', 'Granola', 'Leite em pó'],
    visuals: ['banana', 'morango', 'granola', 'leitePo'],
    base: 'tradicional',
    badge: 'Para dividir',
    vessel: 'pote',
  },
]
