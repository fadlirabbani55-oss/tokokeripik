import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { formatRupiah, ProductItem, ProductVariant } from '../data/umkmData';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem, variant: ProductVariant, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  useEffect(() => {
    if (product && product.variants.length > 0) {
      setSelectedVariantId(product.variants[0].id);
      setQuantity(1);
      setJustAdded(false);
    }
  }, [product]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const handleAdd = () => {
    onAddToCart(product, activeVariant, quantity);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1917]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF9F6] border border-[#E7E2D8] rounded-xl shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-lg bg-[#FAF9F6]/90 border border-[#E7E2D8] text-[#1C1917] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Product visual */}
        <div className="bg-[#F2EFE9] aspect-[4/3] md:aspect-auto md:h-full overflow-hidden">
          <ResilientImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.originNote}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#8C5A2B] font-medium">{product.availability}</span>
            </div>

            <div>
              <h2
                id="pdp-title"
                className="font-serif text-3xl font-semibold text-[#1C1917] leading-tight"
              >
                {product.name}
              </h2>
              <p className="mt-2 text-xl font-semibold text-[#1C1917] tabular-nums">
                {formatRupiah(activeVariant.price)}
                <span className="ml-2 text-sm font-normal text-[#57534E]">
                  / {activeVariant.weight}
                </span>
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#44403C]">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="pt-2 border-t border-[#E7E2D8]">
              <p className="text-xs font-medium text-[#57534E] mb-2.5">
                Pilih Kemasan
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {product.variants.map((variant) => {
                  const isSelected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`px-3 py-2.5 text-left rounded-lg border transition-colors duration-150 cursor-pointer ${
                        isSelected
                          ? 'border-[#1C1917] bg-[#1C1917] text-white'
                          : 'border-[#E7E2D8] bg-white text-[#1C1917] hover:border-[#8C5A2B]'
                      }`}
                    >
                      <div className="text-xs font-medium truncate">{variant.label}</div>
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

            {/* Product Specs */}
            <div className="pt-3 border-t border-[#E7E2D8] space-y-2 text-xs text-[#57534E]">
              <div>
                <span className="font-semibold text-[#1C1917]">Catatan Rasa: </span>
                {product.tastingNotes}
              </div>
              <div>
                <span className="font-semibold text-[#1C1917]">Komposisi: </span>
                {product.ingredients}
              </div>
              <div>
                <span className="font-semibold text-[#1C1917]">Daya Simpan: </span>
                {product.shelfLife} (simpan di tempat sejuk dan kering)
              </div>
            </div>
          </div>

          {/* Quantity + Primary Buy CTA */}
          <div className="pt-4 border-t border-[#E7E2D8] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center justify-between border border-[#E7E2D8] bg-white rounded-lg px-2 h-11">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
                className="w-8 h-8 flex items-center justify-center text-[#1C1917] hover:bg-[#F2EFE9] rounded-md transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums text-[#1C1917]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                aria-label="Tambah jumlah"
                className="w-8 h-8 flex items-center justify-center text-[#1C1917] hover:bg-[#F2EFE9] rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 text-[#E7D3B8]" />
                  <span>Ditambahkan ke Tas</span>
                </>
              ) : (
                <span className="tabular-nums">
                  Tambah ke Tas · {formatRupiah(activeVariant.price * quantity)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
