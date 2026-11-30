export type ProductCategory = 'klasik' | 'cokelat-keju' | 'hampers';

export interface ProductVariant {
  id: string;
  label: string;
  weight: string;
  price: number;
}

export interface ProductItem {
  id: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  shortDesc: string;
  description: string;
  originNote: string;
  shelfLife: string;
  ingredients: string;
  tastingNotes: string;
  image: string;
  variants: ProductVariant[];
  availability: string;
  isFeaturedHamper?: boolean;
}

export interface CraftStep {
  number: string;
  title: string;
  duration: string;
  description: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  location: string;
  outcome: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_pisang_sale_1794880404440.jpg';
export const CRAFT_IMAGE = '/src/assets/images/craft_pengeringan_sale_1794880406904.jpg';

export const PRODUCTS: ProductItem[] = [
  {
    id: 'sale-original-asap',
    name: 'Sale Pisang Asap Original',
    category: 'klasik',
    categoryLabel: 'Klasik Asap',
    shortDesc: 'Pisang Raja Bulu matang pohon diasap perlahan hingga beraroma karamel alami dan renyah keemasan.',
    description:
      'Varian unggulan warisan dapur Ciamis. Diiris memanjang dengan ketebalan presisi, diasap di atas bara kayu buah selama 36 jam, lalu dipanggang hingga renyah tanpa meninggalkan rasa berminyak.',
    originNote: 'Pisang Raja Bulu · Ciamis',
    shelfLife: 'Tahan 4 Bulan',
    ingredients: '100% Pisang Raja Bulu Matang Pohon, Tepung Beras Organik, Sedikit Garam Laut.',
    tastingNotes: 'Manis karamel madu alami, aroma asap kayu lembut, tekstur tipis renyah.',
    image: '/src/assets/images/product_sale_original_1794880405408.jpg',
    availability: 'Tersedia',
    variants: [
      { id: 'orig-250', label: 'Toples Kaca Kedap', weight: '250g', price: 38000 },
      { id: 'orig-500', label: 'Pouch Aluminium', weight: '500g', price: 68000 },
      { id: 'orig-1000', label: 'Kemasan Keluarga', weight: '1kg', price: 128000 },
    ],
  },
  {
    id: 'sale-cokelat-hitam',
    name: 'Sale Cokelat Hitam 70%',
    category: 'cokelat-keju',
    categoryLabel: 'Cokelat & Keju',
    shortDesc: 'Keripik sale panggang renyah dicelup setengah bagian ke cokelat hitam kakao Jawa dengan taburan nibs.',
    description:
      'Memadukan legitnya pisang sale panggang dengan cokelat hitam single-origin berkadar kakao 70%. Tidak terlalu manis, meninggalkan jejak pahit kakao yang seimbang untuk teman minum kopi.',
    originNote: 'Kakao Jawa Timur · Panggang Oven',
    shelfLife: 'Tahan 3 Bulan',
    ingredients: 'Pisang Raja Sale, Cokelat Hitam Couverture 70%, Biji Kakao Sangrai (Nibs).',
    tastingNotes: 'Renungan kakao pekat, karamel pisang panggang, renyah berlapis.',
    image: '/src/assets/images/product_sale_cokelat_1794880403922.jpg',
    availability: 'Produksi Terbatas',
    variants: [
      { id: 'choc-200', label: 'Toples Kaca Kedap', weight: '200g', price: 46000 },
      { id: 'choc-450', label: 'Pouch Aluminium', weight: '450g', price: 88000 },
      { id: 'choc-900', label: 'Kemasan Keluarga', weight: '900g', price: 165000 },
    ],
  },
  {
    id: 'sale-keju-wijen',
    name: 'Sale Keju Panggang & Wijen',
    category: 'cokelat-keju',
    categoryLabel: 'Cokelat & Keju',
    shortDesc: 'Kombinasi manis legit pisang sale panggang dengan parutan keju tua gurih dan wijen putih sangrai.',
    description:
      'Dipanggang dua kali bersama taburan keju tua parut dan wijen sangrai wangi. Menghasilkan keseimbangan rasa manis alami buah pisang dan gurih umami keju yang ringan di lidah.',
    originNote: 'Keju Tua Parut · Wijen Sangrai',
    shelfLife: 'Tahan 3 Bulan',
    ingredients: 'Pisang Kepok Kuning Pilihan, Keju Cheddar Tua, Wijen Putih Sangrai, Tepung Beras.',
    tastingNotes: 'Gurih keju panggang, wangi wijen sangrai, manis buah yang bersih.',
    image: '/src/assets/images/product_sale_keju_1794880407896.jpg',
    availability: 'Tersedia',
    variants: [
      { id: 'keju-220', label: 'Toples Kaca Kedap', weight: '220g', price: 42000 },
      { id: 'keju-500', label: 'Pouch Aluminium', weight: '500g', price: 78000 },
      { id: 'keju-1000', label: 'Kemasan Keluarga', weight: '1kg', price: 145000 },
    ],
  },
  {
    id: 'hampers-lestari-eksklusif',
    name: 'Hampers Anyaman Bambu Lestari',
    category: 'hampers',
    categoryLabel: 'Hampers Eksklusif',
    shortDesc: 'Kotak anyaman bambu dan linen berisi pilihan toples kaca kedap udara serta kartu ucapan personal.',
    description:
      'Dirancang khusus sebagai buah tangan terhormat, bingkisan hari raya, maupun apresiasi relasi bisnis. Menggunakan kotak kerajinan tangan pengrajin lokal dengan dua atau empat toples kaca bersegel rapat.',
    originNote: 'Kerajinan Bambu · Siap Kirim Nasional',
    shelfLife: 'Tahan 4 Bulan',
    ingredients: 'Pilihan Varian Original Asap, Cokelat Hitam 70%, atau Keju Wijen dalam Toples Kaca.',
    tastingNotes: 'Sajian lengkap rasa klasik dan modern dalam kemasan ramah lingkungan.',
    image: '/src/assets/images/product_hampers_eksklusif_1794880407246.jpg',
    availability: 'Siap Pesan',
    isFeaturedHamper: true,
    variants: [
      { id: 'hamp-dwi', label: 'Paket Dwi Rasa (2 Toples)', weight: '500g Netto', price: 135000 },
      { id: 'hamp-catur', label: 'Paket Catur Rasa (4 Toples)', weight: '1kg Netto', price: 255000 },
    ],
  },
];

export const CRAFT_STEPS: CraftStep[] = [
  {
    number: '01',
    title: 'Seleksi Pisang Matang Pohon',
    duration: 'Kebun Mitra Jawa Barat',
    description:
      'Kami hanya memanen Pisang Raja Bulu dan Kepok Kuning pada tingkat kematangan 85%–90% langsung dari petani mitra, sehingga kadar gula buah terbentuk alami tanpa pemanis buatan.',
  },
  {
    number: '02',
    title: 'Pengasapan & Pengeringan Lambat',
    duration: '36 Jam Terkendali',
    description:
      'Irisan pisang disusun di atas nyiru bambu bersih dan melalui proses pengasapan kayu buah bersuhu rendah selama 36 jam untuk mengeluarkan madu karamel alami pisang.',
  },
  {
    number: '03',
    title: 'Pemanggangan Kering & Segel Kedap',
    duration: 'Tanpa Minyak Berlebih',
    description:
      'Tahap akhir menggunakan pemanggangan oven presisi lalu langsung dikemas dalam toples kaca dan pouch kedap udara agar kerenyahan terjaga hingga 4 bulan tanpa bahan pengawet.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'Sebelumnya pelanggan butik oleh-oleh kami sering mengeluhkan keripik pisang yang terlalu berminyak. Sejak beralih ke Lestari Sale, tingkat pembelian ulang meningkat dua kali lipat dalam tiga bulan pertama.',
    author: 'Ratna Dewi Kusuma',
    role: 'Pemilik Gerai Oleh-Oleh Sunda',
    location: 'Bandung',
    outcome: 'Mitra reseller tetap sejak 2023 · 180 toples/bulan',
  },
  {
    quote:
      'Untuk bingkisan akhir tahun klien perusahaan, kami mencari produk UMKM lokal dengan presentasi rapi. Kotak bambu Lestari Sale tiba tepat waktu tanpa ada satu pun keripik yang remuk.',
    author: 'Hendra Wijaya',
    role: 'Kepala Pengadaan Korporat',
    location: 'Jakarta Selatan',
    outcome: '120 paket hampers korporat · pengiriman aman 100%',
  },
];

export const UMKM_PROFILE = {
  brandName: 'Lestari Sale',
  foundedYear: '2018',
  workshopAddress: 'Jl. Raya Panumbangan No. 48, Ciamis, Jawa Barat 46263',
  operatingHours: 'Senin – Sabtu · 08.00 – 17.00 WIB',
  whatsappNumber: '08117899123',
  email: 'salam@lestarisale.id',
  certifications: 'P-IRT 2143207011248-26 · Halal ID3211000482910',
  freeShippingThreshold: 150000,
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
