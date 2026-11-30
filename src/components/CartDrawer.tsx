import { FormEvent, useEffect, useState } from 'react';
import { Check, Copy, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  formatRupiah,
  ProductItem,
  ProductVariant,
  UMKM_PROFILE,
} from '../data/umkmData';
import { ResilientImage } from './ResilientImage';

export interface CartEntry {
  product: ProductItem;
  variant: ProductVariant;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQuantity: (variantId: string, delta: number) => void;
  onRemoveItem: (variantId: string) => void;
  onClearCart: () => void;
}

type PaymentMethod = 'transfer' | 'cod';

interface ConfirmedOrder {
  orderCode: string;
  customerName: string;
  whatsapp: string;
  address: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  total: number;
  shippingFee: number;
  itemsSummary: { name: string; variantLabel: string; quantity: number; subtotal: number }[];
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('transfer');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen && step === 'confirmed') {
      setStep('cart');
    }
  }, [isOpen, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.variant.price * entry.quantity,
    0
  );
  const freeShippingReached = subtotal >= UMKM_PROFILE.freeShippingThreshold;
  const remainingForFreeShipping = Math.max(
    0,
    UMKM_PROFILE.freeShippingThreshold - subtotal
  );
  const shippingFee = items.length === 0 ? 0 : freeShippingReached ? 0 : 18000;
  const grandTotal = subtotal + shippingFee;

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !whatsapp.trim() || !address.trim() || !postalCode.trim()) {
      setFormError('Mohon lengkapi nama penerima, nomor WhatsApp, alamat, dan kode pos.');
      return;
    }

    const orderNum = `LS-${Math.floor(1000 + Math.random() * 9000)}`;
    const summary: ConfirmedOrder = {
      orderCode: orderNum,
      customerName: customerName.trim(),
      whatsapp: whatsapp.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      paymentMethod,
      total: grandTotal,
      shippingFee,
      itemsSummary: items.map((entry) => ({
        name: entry.product.name,
        variantLabel: `${entry.variant.label} (${entry.variant.weight})`,
        quantity: entry.quantity,
        subtotal: entry.variant.price * entry.quantity,
      })),
    };

    setConfirmedOrder(summary);
    setFormError('');
    setStep('confirmed');
    onClearCart();
  };

  const handleCopySummary = async () => {
    if (!confirmedOrder) return;
    const lines = [
      `Halo Lestari Sale, saya ingin mengonfirmasi pesanan ${confirmedOrder.orderCode}:`,
      ...confirmedOrder.itemsSummary.map(
        (i) => `- ${i.name} (${i.variantLabel}) x${i.quantity} = ${formatRupiah(i.subtotal)}`
      ),
      `Ongkos Kirim: ${confirmedOrder.shippingFee === 0 ? 'Gratis' : formatRupiah(confirmedOrder.shippingFee)}`,
      `Total: ${formatRupiah(confirmedOrder.total)}`,
      `Metode Pembayaran: ${confirmedOrder.paymentMethod === 'cod' ? 'COD (Bayar di Tempat)' : 'Transfer Bank / QRIS'}`,
      `Penerima: ${confirmedOrder.customerName} (${confirmedOrder.whatsapp})`,
      `Alamat: ${confirmedOrder.address}, Kode Pos ${confirmedOrder.postalCode}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Tas Belanja"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF9F6] h-full flex flex-col border-l border-[#E7E2D8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#E7E2D8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#8C5A2B]" strokeWidth={1.75} />
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              {step === 'confirmed'
                ? 'Pesanan Dikonfirmasi'
                : step === 'checkout'
                  ? 'Pengiriman & Bayar'
                  : 'Tas Belanja'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tas belanja"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-white border border-[#E7E2D8] space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C5A2B]">
                  <Check className="w-4 h-4" />
                  <span>Pesanan #{confirmedOrder.orderCode} Dikonfirmasi</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                  Terima kasih, {confirmedOrder.customerName}
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Tim dapur kami di Ciamis segera menyiapkan kemasan kedap udara terbaik untuk pesanan Anda.
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-xs font-semibold text-[#57534E] uppercase tracking-wider">
                  Ringkasan Pesanan
                </p>
                <div className="divide-y divide-[#E7E2D8] border-y border-[#E7E2D8]">
                  {confirmedOrder.itemsSummary.map((item, idx) => (
                    <div key={idx} className="py-3 flex justify-between gap-4">
                      <div>
                        <p className="font-medium text-[#1C1917]">{item.name}</p>
                        <p className="text-xs text-[#57534E]">
                          {item.variantLabel} · {item.quantity}x
                        </p>
                      </div>
                      <span className="font-medium tabular-nums text-[#1C1917]">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 pt-1 text-sm">
                  <div className="flex justify-between text-[#57534E]">
                    <span>Ongkos Kirim</span>
                    <span className="tabular-nums">
                      {confirmedOrder.shippingFee === 0
                        ? 'Gratis (Jawa–Bali)'
                        : formatRupiah(confirmedOrder.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-base text-[#1C1917] pt-1">
                    <span>Total Pembayaran</span>
                    <span className="tabular-nums">{formatRupiah(confirmedOrder.total)}</span>
                  </div>
                  <div className="pt-2 text-xs text-[#57534E] space-y-1">
                    <p>
                      <span className="font-medium text-[#1C1917]">Metode: </span>
                      {confirmedOrder.paymentMethod === 'cod'
                        ? 'Bayar di Tempat (COD)'
                        : 'Transfer Bank / QRIS'}
                    </p>
                    <p>
                      <span className="font-medium text-[#1C1917]">Alamat: </span>
                      {confirmedOrder.address} ({confirmedOrder.postalCode})
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="w-4 h-4 text-[#E7D3B8]" />
                      <span>Ringkasan Disalin untuk WhatsApp</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Salin Ringkasan untuk WhatsApp</span>
                    </>
                  )}
                </button>
                <p className="text-xs text-center text-[#57534E]">
                  Kirimkan salinan ini ke WhatsApp resmi kami di{' '}
                  <span className="font-medium text-[#1C1917] tabular-nums">
                    {UMKM_PROFILE.whatsappNumber}
                  </span>{' '}
                  untuk pelacakan resi instan.
                </p>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#F2EFE9] flex items-center justify-center text-[#8C5A2B]">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div className="space-y-1 max-w-xs">
                <p className="font-serif text-xl font-semibold text-[#1C1917]">
                  Tas belanja masih kosong
                </p>
                <p className="text-sm text-[#57534E]">
                  Pilih varian keripik pisang sale favorit Anda dari koleksi kami.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors cursor-pointer"
              >
                Jelajahi Koleksi
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-5">
              {/* Free shipping progress banner */}
              <div className="p-3.5 rounded-lg bg-[#F2EFE9] border border-[#E7E2D8] text-xs text-[#44403C]">
                {freeShippingReached ? (
                  <p className="font-medium text-[#1C1917]">
                    Pesanan Anda memenuhi syarat Gratis Ongkir Jawa–Bali.
                  </p>
                ) : (
                  <p>
                    Tambah{' '}
                    <span className="font-semibold text-[#1C1917] tabular-nums">
                      {formatRupiah(remainingForFreeShipping)}
                    </span>{' '}
                    lagi untuk menikmati Gratis Ongkir Jawa–Bali.
                  </p>
                )}
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-[#E7E2D8]">
                {items.map((entry) => (
                  <div key={entry.variant.id} className="py-4 flex gap-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F2EFE9] shrink-0">
                      <ResilientImage
                        src={entry.product.image}
                        alt={entry.product.name}
                        fallbackTitle={entry.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#1C1917] truncate">
                            {entry.product.name}
                          </h3>
                          <p className="text-xs text-[#57534E] mt-0.5">
                            {entry.variant.label} · {entry.variant.weight}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.variant.id)}
                          aria-label={`Hapus ${entry.product.name}`}
                          className="p-1.5 text-[#78716C] hover:text-[#1C1917] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#E7E2D8] bg-white rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(entry.variant.id, -1)}
                            aria-label="Kurangi jumlah"
                            className="w-8 h-8 flex items-center justify-center text-[#1C1917] hover:bg-[#F2EFE9] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium tabular-nums text-[#1C1917]">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(entry.variant.id, 1)}
                            aria-label="Tambah jumlah"
                            className="w-8 h-8 flex items-center justify-center text-[#1C1917] hover:bg-[#F2EFE9] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-[#1C1917]">
                          {formatRupiah(entry.variant.price * entry.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#E7E2D8]">
                <span className="text-xs font-medium text-[#57534E]">
                  Lengkapi detail pengiriman
                </span>
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="text-xs font-medium text-[#8C5A2B] hover:underline cursor-pointer"
                >
                  Kembali ke Tas
                </button>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]"
                >
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="co-name"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  Nama Penerima
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Ibu Siti Aminah"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-wa"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  Nomor WhatsApp Aktif
                </label>
                <input
                  id="co-wa"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-address"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  Alamat Lengkap Pengiriman
                </label>
                <textarea
                  id="co-address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jalan, nomor rumah, kecamatan, kota/kabupaten"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-postal"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  Kode Pos
                </label>
                <input
                  id="co-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Contoh: 40115"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E]"
                />
              </div>

              <div className="pt-1">
                <span className="block text-xs font-medium text-[#1C1917] mb-2">
                  Metode Pembayaran
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('transfer')}
                    className={`px-3 py-2.5 text-left rounded-lg border text-xs transition-colors cursor-pointer ${
                      paymentMethod === 'transfer'
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#E7E2D8] bg-white text-[#1C1917]'
                    }`}
                  >
                    <div className="font-semibold">Transfer / QRIS</div>
                    <div
                      className={
                        paymentMethod === 'transfer' ? 'text-[#E7D3B8]' : 'text-[#57534E]'
                      }
                    >
                      Verifikasi Otomatis
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`px-3 py-2.5 text-left rounded-lg border text-xs transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#E7E2D8] bg-white text-[#1C1917]'
                    }`}
                  >
                    <div className="font-semibold">COD</div>
                    <div
                      className={
                        paymentMethod === 'cod' ? 'text-[#E7D3B8]' : 'text-[#57534E]'
                      }
                    >
                      Bayar di Tempat
                    </div>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-[#E7E2D8] bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal Produk</span>
                <span className="tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#57534E]">
                <span>Estimasi Ongkir</span>
                <span className="tabular-nums">
                  {freeShippingReached ? 'Gratis' : formatRupiah(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1C1917] pt-2 border-t border-[#E7E2D8]">
                <span>Total</span>
                <span className="tabular-nums">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full px-6 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors cursor-pointer"
              >
                Lanjut ke Pengiriman
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full px-6 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded-lg transition-colors cursor-pointer"
              >
                Konfirmasi Pesanan · {formatRupiah(grandTotal)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
