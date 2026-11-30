import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  MapPin,
  Phone,
  Plus,
  Search,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import {
  CRAFT_IMAGE,
  CRAFT_STEPS,
  formatRupiah,
  HERO_IMAGE,
  ProductCategory,
  ProductItem,
  PRODUCTS,
  ProductVariant,
  TESTIMONIALS,
  UMKM_PROFILE,
} from './data/umkmData';
import { Navbar } from './components/Navbar';
import { ResilientImage } from './components/ResilientImage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, CartEntry } from './components/CartDrawer';
import { ChatAssistant } from './components/ChatAssistant';

type FilterTab = 'all' | ProductCategory;

const FILTER_OPTIONS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'Semua Koleksi' },
  { key: 'klasik', label: 'Klasik Asap' },
  { key: 'cokelat-keju', label: 'Cokelat & Keju' },
  { key: 'hampers', label: 'Hampers Eksklusif' },
];

export default function App() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  // Hamper direct variant selector state
  const hamperProduct = PRODUCTS.find((p) => p.isFeaturedHamper);
  const [selectedHamperVariantId, setSelectedHamperVariantId] = useState<string>(
    hamperProduct?.variants[0].id ?? 'hamp-dwi'
  );

  // Partnership inquiry form state
  const [partnerName, setPartnerName] = useState('');
  const [partnerContact, setPartnerContact] = useState('');
  const [partnerType, setPartnerType] = useState('Reseller & Toko Oleh-Oleh');
  const [partnerMessage, setPartnerMessage] = useState('');
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);

  const retailProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      if (product.isFeaturedHamper) return false;
      const matchesFilter =
        activeFilter === 'all' || product.category === activeFilter;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.shortDesc.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const showHamperSection = useMemo(() => {
    if (!hamperProduct) return false;
    const q = searchQuery.trim().toLowerCase();
    const matchesFilter =
      activeFilter === 'all' || activeFilter === 'hampers';
    const matchesSearch =
      !q ||
      hamperProduct.name.toLowerCase().includes(q) ||
      hamperProduct.shortDesc.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  }, [activeFilter, searchQuery, hamperProduct]);

  const cartCount = useMemo(
    () => cart.reduce((total, entry) => total + entry.quantity, 0),
    [cart]
  );

  const handleAddToCart = (
    product: ProductItem,
    variant: ProductVariant,
    quantity = 1
  ) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.variant.id === variant.id);
      if (existing) {
        return prev.map((item) =>
          item.variant.id === variant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, variant, quantity }];
    });
    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1400);
  };

  const handleUpdateQuantity = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.variant.id === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variant.id !== variantId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handlePartnerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim() || !partnerContact.trim()) return;
    setPartnerSubmitted(true);
  };

  const activeHamperVariant =
    hamperProduct?.variants.find((v) => v.id === selectedHamperVariantId) ??
    hamperProduct?.variants[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main className="flex-1">
        {/* 1. Storefront Hero Section */}
        <section
          id="beranda"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Hero Left Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wider uppercase text-[#8C5A2B]">
                UMKM Pengrajin Sale Pisang · Ciamis, Jawa Barat
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#1C1917]">
                Manis Alami Pisang Raja, Dipanggang hingga Renyah Sempurna
              </h1>

              <p className="text-base leading-relaxed text-[#57534E] max-w-xl">
                Lestari Sale menghadirkan keripik pisang sale tradisional yang diolah dari pisang matang pohon pilihan, diasap perlahan selama 36 jam untuk menghadirkan rasa karamel madu otentik dalam kemasan modern yang higienis.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="#koleksi"
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Jelajahi Koleksi</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#proses"
                  className="inline-flex items-center gap-1.5 px-4 py-3 min-h-[44px] text-sm font-medium text-[#1C1917] hover:text-[#8C5A2B] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Lihat Proses Pengolahan</span>
                </a>
              </div>
            </div>

            {/* Hero Right Column */}
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] lg:aspect-auto lg:h-full rounded-xl overflow-hidden bg-[#F2EFE9] border border-[#E7E2D8]">
                <ResilientImage
                  src={HERO_IMAGE}
                  alt="Keripik pisang sale keemasan dalam mangkuk keramik artisanal"
                  fallbackTitle="Lestari Sale — Sajian Artisanal"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column craft guarantee strip below hero split */}
          <div className="mt-12 pt-8 border-t border-b border-[#E7E2D8] pb-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <p className="font-serif text-xl font-semibold text-[#1C1917]">
                100% Pisang Pilihan
              </p>
              <p className="mt-1 text-xs text-[#57534E]">
                Pisang Raja Bulu & Kepok matang pohon dari petani mitra Jawa Barat
              </p>
            </div>
            <div>
              <p className="font-serif text-xl font-semibold text-[#1C1917] tabular-nums">
                36 Jam Pengasapan
              </p>
              <p className="mt-1 text-xs text-[#57534E]">
                Pengeringan lambat mengeluarkan manis karamel alami tanpa pemanis buatan
              </p>
            </div>
            <div>
              <p className="font-serif text-xl font-semibold text-[#1C1917]">
                Panggang Tanpa Minyak
              </p>
              <p className="mt-1 text-xs text-[#57534E]">
                Tekstur tipis renyah tidak berminyak, daya simpan hingga 4 bulan
              </p>
            </div>
            <div>
              <p className="font-serif text-xl font-semibold text-[#1C1917]">
                Kirim Seluruh Indonesia
              </p>
              <p className="mt-1 text-xs text-[#57534E]">
                Kemasan aman berlapis pelindung serta gratis ongkir Jawa–Bali
              </p>
            </div>
          </div>
        </section>

        {/* 2. Featured Collection Grid */}
        <section
          id="koleksi"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E7E2D8]">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#8C5A2B]">
                Etalase Produk Resmi
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                Koleksi Varian Pilihan
              </h2>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari varian rasa..."
                  aria-label="Cari varian keripik pisang sale"
                  className="w-full sm:w-52 pl-9 pr-3 py-2 text-sm bg-white border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E]"
                />
              </div>

              <div
                role="tablist"
                aria-label="Filter kategori produk"
                className="inline-flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-lg overflow-x-auto"
              >
                {FILTER_OPTIONS.map((tab) => {
                  const isActive = activeFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(tab.key)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#1C1917] shadow-sm'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Retail Products 3-Column Grid */}
          {retailProducts.length === 0 && !showHamperSection ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-serif text-2xl font-semibold text-[#1C1917]">
                Varian tidak ditemukan
              </p>
              <p className="text-sm text-[#57534E]">
                Tidak ada produk yang cocok dengan pencarian Anda saat ini.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1C1917] rounded-lg hover:bg-[#332E2A] transition-colors cursor-pointer"
              >
                Tampilkan Semua Koleksi
              </button>
            </div>
          ) : (
            <div className="mt-8 space-y-10">
              {retailProducts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {retailProducts.map((product) => {
                    const baseVariant = product.variants[0];
                    const isAdded = recentlyAddedId === product.id;
                    return (
                      <article
                        key={product.id}
                        className="group flex flex-col bg-white border border-[#E7E2D8] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="aspect-[4/3] w-full bg-[#F2EFE9] overflow-hidden text-left cursor-pointer"
                        >
                          <ResilientImage
                            src={product.image}
                            alt={product.name}
                            fallbackTitle={product.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>

                        <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-[#57534E]">
                              <span className="uppercase tracking-wider font-medium text-[#8C5A2B]">
                                {product.categoryLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{product.availability}</span>
                            </div>

                            <h3 className="text-lg font-semibold text-[#1C1917] leading-snug font-sans">
                              <button
                                type="button"
                                onClick={() => setSelectedProduct(product)}
                                className="text-left hover:text-[#8C5A2B] transition-colors cursor-pointer"
                              >
                                {product.name}
                              </button>
                            </h3>

                            <p className="text-sm text-[#57534E] leading-relaxed">
                              {product.shortDesc}
                            </p>
                          </div>

                          <div className="pt-4 border-t border-[#E7E2D8] flex items-center justify-between gap-3">
                            <div>
                              <p className="text-base font-semibold tabular-nums text-[#1C1917]">
                                {formatRupiah(baseVariant.price)}
                              </p>
                              <p className="text-xs text-[#57534E] tabular-nums">
                                {baseVariant.label} · {baseVariant.weight}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setSelectedProduct(product)}
                                className="px-3 py-2 min-h-[40px] text-xs font-medium text-[#1C1917] border border-[#E7E2D8] hover:border-[#8C5A2B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                              >
                                Detail
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddToCart(product, baseVariant, 1)}
                                className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[40px] text-xs font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                              >
                                {isAdded ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#E7D3B8]" />
                                    <span>Masuk</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Tambah</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Featured Luxury Hampers Horizontal Card */}
              {showHamperSection && hamperProduct && activeHamperVariant && (
                <article className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#F2EFE9] overflow-hidden">
                    <ResilientImage
                      src={hamperProduct.image}
                      alt={hamperProduct.name}
                      fallbackTitle={hamperProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs text-[#57534E]">
                        <span className="uppercase tracking-wider font-medium text-[#8C5A2B]">
                          {hamperProduct.categoryLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{hamperProduct.originNote}</span>
                      </div>

                      <h3 className="font-display text-3xl font-semibold text-[#1C1917]">
                        {hamperProduct.name}
                      </h3>

                      <p className="text-sm text-[#57534E] leading-relaxed">
                        {hamperProduct.description}
                      </p>

                      {/* Direct Hamper Variant Switcher */}
                      <div className="pt-3">
                        <p className="text-xs font-medium text-[#57534E] mb-2">
                          Pilih Ukuran Kotak Bingkisan
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {hamperProduct.variants.map((variant) => {
                            const isSelected = variant.id === activeHamperVariant.id;
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                onClick={() => setSelectedHamperVariantId(variant.id)}
                                className={`px-3.5 py-2.5 text-left rounded-lg border transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'border-[#1C1917] bg-[#1C1917] text-white'
                                    : 'border-[#E7E2D8] bg-[#FAF9F6] text-[#1C1917] hover:border-[#8C5A2B]'
                                }`}
                              >
                                <div className="text-xs font-medium">{variant.label}</div>
                                <div
                                  className={`text-xs tabular-nums mt-0.5 ${
                                    isSelected ? 'text-[#E7D3B8]' : 'text-[#57534E]'
                                  }`}
                                >
                                  {variant.weight} · {formatRupiah(variant.price)}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E7E2D8] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-2xl font-semibold tabular-nums text-[#1C1917]">
                          {formatRupiah(activeHamperVariant.price)}
                        </span>
                        <span className="ml-2 text-xs text-[#57534E]">
                          Termasuk pita linen & kartu ucapan
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(hamperProduct)}
                          className="px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#1C1917] border border-[#E7E2D8] hover:border-[#8C5A2B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Lihat Rincian
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToCart(hamperProduct, activeHamperVariant, 1)
                          }
                          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {recentlyAddedId === hamperProduct.id ? (
                            <>
                              <Check className="w-4 h-4 text-[#E7D3B8]" />
                              <span>Ditambahkan</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>Tambah ke Tas</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )}
            </div>
          )}
        </section>

        {/* 3. Craftsmanship Story & Attributable Social Proof */}
        <section
          id="proses"
          className="bg-[#F2EFE9]/70 border-y border-[#E7E2D8] py-14 lg:py-20"
        >
          <div
            id="tentang"
            className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-xs font-medium tracking-wider uppercase text-[#8C5A2B]">
                    Warisan Dapur Sejak {UMKM_PROFILE.foundedYear}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
                    Ketekunan Pengrajin di Balik Setiap Irisan
                  </h2>
                  <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                    Berawal dari dapur keluarga di Panumbangan, Ciamis, kami bekerja sama dengan 24 petani pisang lokal untuk menjaga mutu panen sekaligus meningkatkan nilai tambah hasil bumi desa menjadi sajian kebanggaan Nusantara.
                  </p>
                </div>

                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#E7E2D8]">
                  <ResilientImage
                    src={CRAFT_IMAGE}
                    alt="Proses penataan irisan pisang raja di atas nyiru bambu tradisional"
                    fallbackTitle="Rumah Produksi Lestari Sale"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-center">
                <div className="divide-y divide-[#E7E2D8] border-y border-[#E7E2D8]">
                  {CRAFT_STEPS.map((step) => (
                    <div key={step.number} className="py-7 first:pt-6 last:pb-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                        <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                          {step.number}. {step.title}
                        </h3>
                        <span className="text-xs font-medium text-[#8C5A2B]">
                          {step.duration}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#57534E]">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Adjacent Attributable Testimonials */}
            <div className="pt-8 border-t border-[#E7E2D8]">
              <div className="mb-8">
                <p className="text-xs font-medium tracking-wider uppercase text-[#8C5A2B]">
                  Kepercayaan Mitra & Pelanggan
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                  Dipercaya Gerai Oleh-Oleh & Perusahaan
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {TESTIMONIALS.map((item) => (
                  <blockquote
                    key={item.author}
                    className="p-6 sm:p-8 bg-white border border-[#E7E2D8] rounded-xl flex flex-col justify-between gap-6"
                  >
                    <p className="text-sm sm:text-base leading-relaxed text-[#1C1917]">
                      “{item.quote}”
                    </p>
                    <footer className="pt-4 border-t border-[#E7E2D8] space-y-1">
                      <p className="text-sm font-semibold text-[#1C1917]">
                        {item.author}
                      </p>
                      <p className="text-xs text-[#57534E]">
                        {item.role} · {item.location}
                      </p>
                      <p className="text-xs font-medium text-[#8C5A2B] pt-0.5">
                        {item.outcome}
                      </p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Partnership & Direct UMKM Contact Section */}
        <section
          id="kemitraan"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: UMKM Workshop Details */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-medium tracking-wider uppercase text-[#8C5A2B]">
                  Kemitraan & Rumah Produksi
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                  Pemesanan Grosir & Mitra Reseller
                </h2>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Kami membuka peluang kemitraan bagi toko oleh-oleh, kedai kopi, serta pengadaan hampers perusahaan dengan dukungan harga grosir dan label kemasan khusus.
                </p>
              </div>

              <div className="divide-y divide-[#E7E2D8] border-t border-[#E7E2D8] text-sm">
                <div className="py-4 flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#8C5A2B] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#1C1917]">Rumah Produksi</p>
                    <p className="text-[#57534E] mt-0.5">{UMKM_PROFILE.workshopAddress}</p>
                  </div>
                </div>
                <div className="py-4 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#8C5A2B] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#1C1917]">Jam Operasional</p>
                    <p className="text-[#57534E] mt-0.5">{UMKM_PROFILE.operatingHours}</p>
                  </div>
                </div>
                <div className="py-4 flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#8C5A2B] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#1C1917]">Layanan Pelanggan & Grosir</p>
                    <p className="text-[#57534E] mt-0.5 tabular-nums">
                      {UMKM_PROFILE.whatsappNumber} · {UMKM_PROFILE.email}
                    </p>
                  </div>
                </div>
                <div className="py-4 flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-[#8C5A2B] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#1C1917]">Legalitas & Sertifikasi</p>
                    <p className="text-[#57534E] mt-0.5 tabular-nums">
                      {UMKM_PROFILE.certifications}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Simple & Clean Inquiry Form */}
            <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-6 sm:p-8">
              {partnerSubmitted ? (
                <div className="py-8 space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C5A2B]">
                    <Check className="w-4 h-4" />
                    <span>Permintaan Terkirim</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                    Terima kasih, {partnerName}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    Katalog harga mitra untuk kategori <span className="font-medium text-[#1C1917]">{partnerType}</span> akan segera kami kirimkan melalui kontak <span className="font-medium text-[#1C1917]">{partnerContact}</span> dalam waktu maksimal 1x24 jam kerja.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPartnerSubmitted(false);
                      setPartnerName('');
                      setPartnerContact('');
                      setPartnerMessage('');
                    }}
                    className="px-4 py-2 text-xs font-medium text-[#1C1917] border border-[#E7E2D8] hover:border-[#8C5A2B] rounded-lg transition-colors cursor-pointer"
                  >
                    Kirim Pertanyaan Lain
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePartnerSubmit} className="space-y-5">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                      Ajukan Penawaran Kemitraan
                    </h3>
                    <p className="text-xs text-[#57534E] mt-1">
                      Isi formulir singkat berikut untuk menerima daftar harga reseller atau konsultasi paket bingkisan.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="partner-name"
                        className="block text-xs font-medium text-[#1C1917] mb-1.5"
                      >
                        Nama Lengkap / Usaha
                      </label>
                      <input
                        id="partner-name"
                        type="text"
                        required
                        value={partnerName}
                        onChange={(e) => setPartnerName(e.target.value)}
                        placeholder="Contoh: Toko Oleh-Oleh Harum"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="partner-contact"
                        className="block text-xs font-medium text-[#1C1917] mb-1.5"
                      >
                        Nomor WhatsApp / Email
                      </label>
                      <input
                        id="partner-contact"
                        type="text"
                        required
                        value={partnerContact}
                        onChange={(e) => setPartnerContact(e.target.value)}
                        placeholder="0812-xxxx-xxxx"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="partner-type"
                      className="block text-xs font-medium text-[#1C1917] mb-1.5"
                    >
                      Kebutuhan Kemitraan
                    </label>
                    <select
                      id="partner-type"
                      value={partnerType}
                      onChange={(e) => setPartnerType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E7E2D8] rounded-lg text-[#1C1917]"
                    >
                      <option value="Reseller & Toko Oleh-Oleh">Reseller & Toko Oleh-Oleh</option>
                      <option value="Hampers Korporat & Acara">Hampers Korporat & Acara</option>
                      <option value="Kemitraan Kedai Kopi">Kemitraan Kedai Kopi</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="partner-note"
                      className="block text-xs font-medium text-[#1C1917] mb-1.5"
                    >
                      Estimasi Kebutuhan & Kota Tujuan
                    </label>
                    <textarea
                      id="partner-note"
                      rows={3}
                      value={partnerMessage}
                      onChange={(e) => setPartnerMessage(e.target.value)}
                      placeholder="Contoh: Kebutuhan 50 toples varian campur untuk pengiriman ke Surabaya."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors cursor-pointer"
                  >
                    Minta Katalog & Harga Mitra
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E7E2D8] bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57534E]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-serif text-lg font-semibold text-[#1C1917]">
              Lestari Sale
            </span>
            <span aria-hidden="true">·</span>
            <span>Ciamis, Jawa Barat</span>
            <span aria-hidden="true">·</span>
            <span>© 2026 Lestari Sale Nusantara</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#koleksi" className="hover:text-[#1C1917] transition-colors">
              Koleksi
            </a>
            <a href="#proses" className="hover:text-[#1C1917] transition-colors">
              Proses
            </a>
            <a href="#tentang" className="hover:text-[#1C1917] transition-colors">
              Tentang Kami
            </a>
            <a href="#kemitraan" className="hover:text-[#1C1917] transition-colors">
              Kemitraan
            </a>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <ChatAssistant />
    </div>
  );
}
