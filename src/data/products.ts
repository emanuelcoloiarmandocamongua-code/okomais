export type Product = {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  category: string;
  image: string;
  images?: string[];
  video?: string;
  description: string;
  rating: number;
  reviews: number;
  stock: number;
  lowStockThreshold?: number;
  featured?: boolean;
};

export const categories = [
  { slug: "lazer", name: "Lazer e diversão", icon: "🏖️" },
  { slug: "bebes", name: "Bebês", icon: "🍼" },
  { slug: "eletrodomesticos", name: "Eletrodomésticos", icon: "🔌" },
  { slug: "beleza", name: "Beleza", icon: "💄" },
  { slug: "diversos", name: "Diversos", icon: "🛍️" },
];

const img = (q: string) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&w=800&q=80`;

export const products: Product[] = [
  {
    id: "pool-intex-easyset-305",
    name: "Piscina Intex Easy Set 305 x 76 cm",
    price: 85000,
    oldPrice: 110000,
    category: "lazer",
    image: img("photo-1519823551278-64ac92734fb1"),
    images: [
      img("photo-1519823551278-64ac92734fb1"),
      img("photo-1571902943202-507ec2618e8f"),
      img("photo-1562113530-57ba467cea38"),
    ],
    description:
      "Piscina insuflável Intex Easy Set de 305 cm de diâmetro e 76 cm de altura. Fácil montagem em minutos — basta insuflar o anel superior e encher com água. Inclui bomba de filtração. Ideal para o quintal em Luanda.",
    rating: 4.8,
    reviews: 96,
    stock: 8,
    featured: true,
  },
  {
    id: "pool-intex-easyset-366",
    name: "Piscina Intex Easy Set 366 x 76 cm",
    price: 120000,
    oldPrice: 150000,
    category: "lazer",
    image: img("photo-1571902943202-507ec2618e8f"),
    images: [
      img("photo-1571902943202-507ec2618e8f"),
      img("photo-1519823551278-64ac92734fb1"),
    ],
    description:
      "Piscina Intex Easy Set de 366 cm — perfeita para toda a família. Estrutura resistente Super-Tough, bomba filtrante incluída e capa de proteção. Diversão garantida no verão em Angola.",
    rating: 4.7,
    reviews: 74,
    stock: 6,
    featured: true,
  },
  {
    id: "pool-bestway-steelpro-366",
    name: "Piscina Bestway Steel Pro 366 x 100 cm",
    price: 185000,
    oldPrice: 220000,
    category: "lazer",
    image: img("photo-1562113530-57ba467cea38"),
    images: [
      img("photo-1562113530-57ba467cea38"),
      img("photo-1519823551278-64ac92734fb1"),
    ],
    description:
      "Piscina Bestway Steel Pro com estrutura em aço reforçado, 366 cm de diâmetro e 100 cm de profundidade. Inclui bomba de filtração e escada. Montagem robusta e duradoura.",
    rating: 4.9,
    reviews: 58,
    stock: 4,
    featured: true,
  },
  {
    id: "pool-bestway-family-262",
    name: "Piscina Bestway Family 262 x 175 x 51 cm",
    price: 65000,
    category: "lazer",
    image: img("photo-1533106958148-daaeab8b83fe"),
    description:
      "Piscina retangular Bestway ideal para crianças e adultos. Paredes reforçadas e válvula de drenagem para esvaziar facilmente.",
    rating: 4.5,
    reviews: 41,
    stock: 12,
    featured: true,
  },
  {
    id: "pool-intex-kids-166",
    name: "Piscina Insuflável Intex Kids 166 x 100 x 28 cm",
    price: 22000,
    category: "lazer",
    image: img("photo-1519671482749-fd09be7ccebf"),
    description:
      "Piscina insuflável para crianças, colorida e segura. Fácil de encher e transportar.",
    rating: 4.6,
    reviews: 33,
    stock: 25,
  },
  {
    id: "baby-carrinho",
    name: "Carrinho de Bebé 3-em-1",
    price: 145000,
    oldPrice: 175000,
    category: "bebes",
    image: img("photo-1519689680058-324335c77eba"),
    description:
      "Carrinho de bebé versátil com alcofa, cadeira auto e passeio. Dobragem compacta e rodas todo-o-terreno.",
    rating: 4.7,
    reviews: 52,
    stock: 10,
  },
  {
    id: "baby-cadeira-auto",
    name: "Cadeira Auto para Bebé Grupo 0/1/2",
    price: 75000,
    category: "bebes",
    image: img("photo-1515488042361-ee00e0ddd4e4"),
    description:
      "Cadeira auto segura, homologada para crianças dos 0 aos 25 kg. Sistema Isofix e proteção lateral.",
    rating: 4.8,
    reviews: 38,
    stock: 14,
  },
  {
    id: "elet-frigorifico",
    name: "Frigorífico Combinado 320L Classe A",
    price: 385000,
    oldPrice: 450000,
    category: "eletrodomesticos",
    image: img("photo-1584568694244-14fbdf83bd30"),
    description:
      "Frigorífico combinado de grande capacidade, baixo consumo e prateleiras ajustáveis. Ideal para famílias.",
    rating: 4.6,
    reviews: 47,
    stock: 5,
    featured: true,
  },
  {
    id: "elet-maquina-lavar",
    name: "Máquina de Lavar Roupa 9kg",
    price: 295000,
    category: "eletrodomesticos",
    image: img("photo-1626806787461-102c1bfaaea1"),
    description:
      "Máquina de lavar frontal de 9 kg com 15 programas e função rápida. Silenciosa e eficiente.",
    rating: 4.5,
    reviews: 29,
    stock: 7,
  },
  {
    id: "elet-microondas",
    name: "Micro-ondas 25L com Grill",
    price: 55000,
    category: "eletrodomesticos",
    image: img("photo-1585659722983-3a675dabf23d"),
    description:
      "Micro-ondas com função grill, 25 litros de capacidade e 5 níveis de potência.",
    rating: 4.4,
    reviews: 22,
    stock: 18,
  },
  {
    id: "beleza-kit",
    name: "Kit Cuidado Facial Completo",
    price: 22500,
    category: "beleza",
    image: img("photo-1556228720-195a672e8a03"),
    description: "Kit completo para hidratação e cuidado diário da pele.",
    rating: 4.6,
    reviews: 76,
    stock: 25,
  },
  {
    id: "beleza-perfume",
    name: "Perfume Floral 100ml",
    price: 34500,
    oldPrice: 42000,
    category: "beleza",
    image: img("photo-1541643600914-78b084683601"),
    description: "Fragrância floral elegante para todas as ocasiões.",
    rating: 4.6,
    reviews: 58,
    stock: 18,
  },
  {
    id: "div-mochila",
    name: "Mochila Urbana Resistente",
    price: 18500,
    category: "diversos",
    image: img("photo-1553062407-98eeb64c6a62"),
    description: "Mochila com compartimento para portátil e design moderno.",
    rating: 4.5,
    reviews: 67,
    stock: 22,
  },
  {
    id: "div-panela",
    name: "Conjunto de Panelas Antiaderente 7 peças",
    price: 45000,
    category: "diversos",
    image: img("photo-1584990347449-a5d9f800a783"),
    description: "Conjunto completo de panelas antiaderentes com tampas em vidro temperado.",
    rating: 4.5,
    reviews: 19,
    stock: 10,
  },
];

export function findProduct(id: string) {
  return products.find((p) => p.id === id);
}

export type Review = { author: string; rating: number; comment: string; date: string };

export const sampleReviews: Review[] = [
  { author: "Maria S.", rating: 5, comment: "Produto excelente, entrega rápida em Luanda!", date: "2025-05-12" },
  { author: "João P.", rating: 4, comment: "Muito bom, recomendo a OKOmais Angola!", date: "2025-04-28" },
  { author: "Ana L.", rating: 5, comment: "Atendimento pelo WhatsApp foi impecável.", date: "2025-03-15" },
];