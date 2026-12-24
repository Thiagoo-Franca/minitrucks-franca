export interface Miniatura {
  slug: string
  nome: string
  modelo: string
  escala: string
  preco: string
}

export const featuredMiniatures: Miniatura[] = [
  {
    slug: "scania-r500",
    nome: "Scania R 500",
    modelo: "R 500",
    escala: "1:24",
    preco: "R$ 249,00",
  },
  {
    slug: "volvo-fh16",
    nome: "Volvo FH16",
    modelo: "FH16",
    escala: "1:24",
    preco: "R$ 269,00",
  },
  {
    slug: "mercedes-actros",
    nome: "Mercedes Actros",
    modelo: "Actros",
    escala: "1:25",
    preco: "R$ 229,00",
  },
  {
    slug: "ford-f1000",
    nome: "Ford F-1000",
    modelo: "F-1000",
    escala: "1:32",
    preco: "R$ 189,00",
  },
]

export function getFeaturedMiniatures(): Miniatura[] {
  return featuredMiniatures
}
