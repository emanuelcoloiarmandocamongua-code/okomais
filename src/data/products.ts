export type Product = {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  category: string;
  image: string;
  description: string;
  rating: number;
  reviews: number;
  stock: number;
  featured?: boolean;
};

export const categories = [
  { slug: "electronicos", name: "Eletrónicos", icon: "📱" },
  { slug: "moda", name: "Moda", icon: "👕" },
  { slug: "casa", name: "Casa & Cozinha", icon: "🏠" },
  { slug: "beleza", name: "Beleza", icon: "💄" },
  { slug: "infantil", name: "Infantil", icon: "🧸" },
  { slug: "desporto", name: "Desporto", icon: "⚽" },
];

const img = (q: string) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&w=800&q=80`;

export const products: Product[] = [
  {
    id: "p1",
    name: "Smartphone OKO X10",
    price: 145000,
    oldPrice: 175000,
    category: "electronicos",
    image: img("photo-1511707171634-5f897ff02aa9"),
    description: "Smartphone com câmara de 50MP, 128GB de memória e bateria de longa duração.",
    rating: 4.7,
    reviews: 128,
    stock: 12,
    featured: true,
  },
  {
    id: "p2",
    name: "Auscultadores Bluetooth Pro",
    price: 18500,
    oldPrice: 25000,
    category: "electronicos",
    image: img("photo-1505740420928-5e560c06d30e"),
    description: "Som de alta fidelidade com cancelamento de ruído e 30h de autonomia.",
    rating: 4.6,
    reviews: 89,
    stock: 30,
    featured: true,
  },
  {
    id: "p3",
    name: "Relógio Inteligente Fit",
    price: 32000,
    category: "electronicos",
    image: img("photo-1546868871-7041f2a55e12"),
    description: "Monitorize o seu treino, sono e saúde com este relógio inteligente.",
    rating: 4.5,
    reviews: 54,
    stock: 20,
    featured: true,
  },
  {
    id: "p4",
    name: "T-shirt Premium Algodão",
    price: 6500,
    category: "moda",
    image: img("photo-1521572163474-6864f9cf17ab"),
    description: "T-shirt 100% algodão, confortável e elegante para o dia-a-dia.",
    rating: 4.4,
    reviews: 42,
    stock: 60,
  },
  {
    id: "p5",
    name: "Ténis Desportivo Run",
    price: 28500,
    oldPrice: 35000,
    category: "desporto",
    image: img("photo-1542291026-7eec264c27ff"),
    description: "Ténis leve e respirável, ideal para corrida e treino diário.",
    rating: 4.8,
    reviews: 211,
    stock: 18,
    featured: true,
  },
  {
    id: "p6",
    name: "Cafeteira Elétrica 1.5L",
    price: 22000,
    category: "casa",
    image: img("photo-1517668808822-9ebb02f2a0e6"),
    description: "Prepare café fresco em minutos com esta cafeteira moderna.",
    rating: 4.3,
    reviews: 31,
    stock: 14,
  },
  {
    id: "p7",
    name: "Kit Cuidado Facial",
    price: 12500,
    category: "beleza",
    image: img("photo-1556228720-195a672e8a03"),
    description: "Kit completo para hidratação e cuidado diário da pele.",
    rating: 4.6,
    reviews: 76,
    stock: 25,
  },
  {
    id: "p8",
    name: "Brinquedo Educativo",
    price: 8500,
    category: "infantil",
    image: img("photo-1558877385-8c1b8b9d3b1b"),
    description: "Brinquedo seguro e divertido para desenvolver a criatividade.",
    rating: 4.9,
    reviews: 14,
    stock: 40,
  },
  {
    id: "p9",
    name: "Mochila Urbana Resistente",
    price: 14500,
    category: "moda",
    image: img("photo-1553062407-98eeb64c6a62"),
    description: "Mochila com compartimento para portátil e design moderno.",
    rating: 4.5,
    reviews: 67,
    stock: 22,
  },
  {
    id: "p10",
    name: "Bola de Futebol Pro",
    price: 9500,
    category: "desporto",
    image: img("photo-1614632537190-23e4146777db"),
    description: "Bola oficial de qualidade profissional para todos os terrenos.",
    rating: 4.7,
    reviews: 38,
    stock: 50,
  },
  {
    id: "p11",
    name: "Liquidificador Power",
    price: 16500,
    category: "casa",
    image: img("photo-1585515320310-259814833e62"),
    description: "Liquidificador potente com várias velocidades e copo de vidro.",
    rating: 4.2,
    reviews: 22,
    stock: 15,
  },
  {
    id: "p12",
    name: "Perfume Floral 100ml",
    price: 19500,
    oldPrice: 24000,
    category: "beleza",
    image: img("photo-1541643600914-78b084683601"),
    description: "Fragrância floral elegante para todas as ocasiões.",
    rating: 4.6,
    reviews: 58,
    stock: 18,
    featured: true,
  },
];

export function findProduct(id: string) {
  return products.find((p) => p.id === id);
}

export type Review = { author: string; rating: number; comment: string; date: string };

export const sampleReviews: Review[] = [
  { author: "Maria S.", rating: 5, comment: "Produto excelente, entrega rápida em Luanda!", date: "2025-05-12" },
  { author: "João P.", rating: 4, comment: "Muito bom, recomendo a OKO+!", date: "2025-04-28" },
  { author: "Ana L.", rating: 5, comment: "Atendimento pelo WhatsApp foi impecável.", date: "2025-03-15" },
];