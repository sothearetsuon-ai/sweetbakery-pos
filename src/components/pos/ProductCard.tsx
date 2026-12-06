import React, { useState } from 'react';
import { Plus, Check, Sparkles, Flame, Heart, Cake, RefreshCw, X, Barcode } from 'lucide-react';
import { Product } from '../../types';
import { useBakery } from '../../context/BakeryContext';
import { t } from '../../utils/translations';
import { soundFx } from '../../utils/audio';
import { getProductImageUrl } from '../../utils/imagePath';
import { roundKhr } from '../../utils/currencyUtils';
import { fixKhmerMojibake } from '../../utils/khmerEncoding';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

const ProductCardComponent: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const { lang, exchangeRate, restockProduct, isDemoMode, hideDemoPrices } = useBakery();
  const text = t[lang];
  const [justAdded, setJustAdded] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isImgLoaded, setIsImgLoaded] = useState(true);
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [addQty, setAddQty] = useState('10');
  const [restockLocation, setRestockLocation] = useState<'DISPLAY' | 'FREEZER'>('DISPLAY');

  // Reset imgError if product id or image key changes
  const imageKey = product.imageUrl || (product.images && product.images.length > 0 ? product.images[0] : '');
  React.useEffect(() => {
    setImgError(false);
    setIsImgLoaded(true);
  }, [product.id, imageKey]);

  const handleAdd = () => {
    soundFx.playPop();
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 600);
  };

  const rawName = lang === 'km' ? product.nameKh : product.nameEn;
  const name = fixKhmerMojibake(rawName) || rawName;
  const priceKhr = roundKhr(product.priceKhr ?? (product.priceUsd * exchangeRate));
  const priceUsd = product.priceKhr ? Number((priceKhr / exchangeRate).toFixed(2)) : product.priceUsd;

  const isBestSeller = product.id === 'p1' || product.id === 'p5';
  const isFresh = product.id === 'p2' || product.id === 'p6';

  const rawImage = (!imgError && imageKey) || '';
  const displayImage = rawImage ? getProductImageUrl(rawImage) : '';

  return (
    <div
      onClick={handleAdd}
      style={{ contentVisibility: 'auto', containIntrinsicSize: '240px' }}
      className="pos-product-card group bg-white hover:bg-rose-50/20 rounded-3xl border border-slate-200/80 hover:border-pink-400/80 overflow-hidden shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(244,63,117,0.12)] hover:-translate-y-1 transition-transform duration-200 cursor-pointer flex flex-col justify-between select-none relative transform-gpu ring-1 ring-slate-100"
    >
      <div>
        {/* Image Frame with Shimmer Skeleton */}
        <div className="relative w-full h-32 sm:h-40 bg-gradient-to-br from-rose-50/80 via-pink-50/50 to-amber-50/50 overflow-hidden flex items-center justify-center">
          {displayImage && !imgError ? (
            <>
              {!isImgLoaded && (
                <div className="absolute inset-0 bg-gradient-to-r from-rose-100/40 via-white/60 to-rose-100/40 animate-pulse flex items-center justify-center z-0">
                  <Cake className="w-8 h-8 text-rose-200/70" />
                </div>
              )}
              <img
                src={displayImage}
                alt={name}
                loading={displayImage.startsWith('data:') ? 'eager' : 'lazy'}
                decoding="async"
                onLoad={() => setIsImgLoaded(true)}
                onError={() => {
                  setImgError(true);
                  setIsImgLoaded(true);
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out transform-gpu relative z-[1]"
              />
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 text-rose-300 p-2">
              <Cake className="w-10 h-10 text-rose-300/80" />
              <span className="text-[10px] font-bold text-slate-400 mt-1 px-2 text-center line-clamp-1">{name}</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity z-[2] pointer-events-none" />

          {/* Top Badges */}
          <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-col gap-1 z-10">
            {product.displayTarget === 'CATALOG' && (
              <span className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[9.5px] font-black px-2 py-0.5 rounded-full shadow-md flex items-center gap-1 backdrop-blur-xs">
                <span>📖 កាតាឡុក</span>
              </span>
            )}
            {isBestSeller && (
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1 backdrop-blur-xs">
                <Sparkles className="w-3 h-3 text-yellow-200" />
                Best Seller
              </span>
            )}
            {isFresh && (
              <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1 backdrop-blur-xs">
                <Flame className="w-3 h-3 text-emerald-200 animate-pulse" />
                ស្រស់ៗ
              </span>
            )}
          </div>

          {/* Favorite Heart Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundFx.playChime();
              setIsLiked(!isLiked);
            }}
            className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white backdrop-blur-md flex items-center justify-center transition-transform active:scale-90 shadow-sm z-10"
          >
            <Heart
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                isLiked ? 'fill-rose-500 text-rose-500 scale-110' : 'text-slate-400'
              }`}
            />
          </button>

          {/* Stock remaining tag - Clickable for quick restock on phone & desktop */}
          {product.stockQty <= 5 && product.stockQty > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundFx.playPop();
                setIsRestockOpen(true);
              }}
              title="ចុចដើម្បីបន្ថែមស្តុក"
              className="absolute bottom-1.5 left-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1 active:scale-95 cursor-pointer z-10"
            >
              <span>សល់ {product.stockQty} {fixKhmerMojibake(product.unit) || product.unit}</span>
              <span className="underline opacity-90">+ថែមស្តុក</span>
            </button>
          )}

          {product.stockQty === 0 && (
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs flex flex-col items-center justify-center p-2 z-20 text-center gap-2">
              <span className="bg-rose-600 text-white text-xs font-black px-3 py-1 rounded-xl shadow-md">
                {text.outOfStock}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundFx.playPop();
                  setIsRestockOpen(true);
                }}
                className="px-3 py-1.5 bg-white hover:bg-pink-50 text-pink-600 font-black text-xs rounded-xl shadow-md border border-pink-200 flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 animate-spin-slow" />
                <span>+ បន្ថែមស្តុក</span>
              </button>
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="p-3 sm:p-3.5 space-y-1">
          <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-pink-600 transition-colors">
            {name}
          </h3>
          {product.description && (
            <p className="text-[11px] text-slate-500 font-medium line-clamp-1">
              {fixKhmerMojibake(product.description)}
            </p>
          )}
          {(product.displayQty !== undefined || product.freezerQty !== undefined) && product.categoryId !== 'party' && (
            <div className="flex items-center gap-1 flex-wrap pt-0.5">
              <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200/80">
                🪟 តាំង: {product.displayQty ?? 0}
              </span>
              <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200/80">
                ❄️ កក: {product.freezerQty ?? 0}
              </span>
            </div>
          )}
          {product.barcode && (
            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono bg-slate-100/90 w-fit px-1.5 py-0.5 rounded-md border border-slate-200/60">
              <Barcode className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="truncate max-w-[120px]">{product.barcode}</span>
            </div>
          )}
        </div>
      </div>

      {/* Pricing & Add Button (Prioritizing KHR ៛ First!) */}
      <div className="px-3 sm:px-3.5 pb-3 sm:pb-3.5 pt-2 flex items-center justify-between border-t border-rose-50/80 mt-0.5 bg-gradient-to-b from-transparent to-rose-50/20">
        {isDemoMode && hideDemoPrices ? (
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-black text-rose-600 bg-rose-50 px-2.5 py-1 rounded-xl border border-rose-200/70 font-battambang">
              <Sparkles className="w-3 h-3 text-rose-500 shrink-0" />
              <span>តម្លៃតាមម៉ូដ</span>
            </div>
            <div className="text-[9px] text-slate-400 font-bold font-battambang mt-0.5">
              (បិទតម្លៃក្នុង Demo)
            </div>
          </div>
        ) : (
          <div className="space-y-0.5">
            {/* KHR FIRST in large bold font with font-num */}
            <div className="text-xs sm:text-base font-black text-rose-600 tracking-tight font-num flex items-baseline gap-1">
              <span>{priceKhr.toLocaleString()}</span>
              <span className="text-[11px] sm:text-xs font-bold text-rose-500">៛</span>
            </div>
            {/* USD second */}
            <div className="text-[10px] sm:text-[11px] text-slate-500 font-bold font-num bg-slate-100/80 px-1.5 py-0.5 rounded-md w-fit">
              ${priceUsd.toFixed(2)}
            </div>
          </div>
        )}

        {product.stockQty === 0 ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundFx.playPop();
              setIsRestockOpen(true);
            }}
            className="px-2.5 py-1.5 bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-200 font-bold rounded-xl text-[11px] flex items-center gap-1 shadow-2xs active:scale-95 transition-all"
            title="បញ្ចូលស្តុកនំនេះ"
          >
            <Plus className="w-3 h-3 stroke-[3]" />
            <span>ថែមស្តុក</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAdd();
            }}
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all duration-200 shadow-md ${
              justAdded
                ? 'bg-emerald-500 text-white scale-110 shadow-emerald-500/30'
                : 'bg-gradient-to-tr from-pink-600 via-rose-500 to-rose-600 text-white hover:shadow-pink-500/30 group-hover:scale-105 active:scale-90 hover:brightness-105'
            }`}
          >
            {justAdded ? (
              <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
            ) : (
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
            )}
          </button>
        )}
      </div>

      {/* Quick Restock Modal */}
      {isRestockOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-rose-100 space-y-4 animate-in fade-in zoom-in-95 duration-150 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-rose-100/70 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center font-bold">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">បញ្ចូលស្តុកនំថ្មី</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRestockOpen(false)}
                className="w-7 h-7 rounded-full hover:bg-slate-100 text-slate-400 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="bg-rose-50/60 border border-rose-100 rounded-2xl p-3 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">ស្តុកបច្ចុប្បន្ន៖</span>
                  <span className={`font-black text-sm ${product.stockQty === 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                    {product.stockQty} {product.unit} {product.stockQty === 0 ? '(អស់ពីស្តុក)' : ''}
                  </span>
                </div>
                {product.categoryId !== 'party' && (
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-rose-100">
                    <span className="font-bold text-pink-700">
                      🪟 ទូរតាំង: {product.displayQty ?? product.stockQty ?? 0} {product.unit}
                    </span>
                    <span className="font-bold text-sky-700">
                      ❄️ ទូកក: {product.freezerQty ?? 0} {product.unit}
                    </span>
                  </div>
                )}
              </div>

              {product.categoryId !== 'party' && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playPop();
                      setRestockLocation('DISPLAY');
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                      restockLocation === 'DISPLAY'
                        ? 'bg-pink-600 text-white border-pink-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
                    }`}
                  >
                    🪟 ទូរតាំង
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playPop();
                      setRestockLocation('FREEZER');
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                      restockLocation === 'FREEZER'
                        ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50'
                    }`}
                  >
                    ❄️ ទូកក
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ចំនួនដែលត្រូវបន្ថែម ({product.unit})
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={addQty}
                  onChange={(e) => setAddQty(e.target.value)}
                  className="w-full px-4 py-2.5 text-lg font-black border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 text-slate-800 text-center"
                />
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[5, 10, 20, 50].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      soundFx.playPop();
                      setAddQty(val.toString());
                    }}
                    className="py-1.5 bg-slate-100 hover:bg-pink-50 hover:text-pink-600 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer active:scale-95"
                  >
                    +{val}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsRestockOpen(false)}
                className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                បោះបង់
              </button>
              <button
                type="button"
                onClick={() => {
                  const qty = parseInt(addQty, 10) || 0;
                  if (qty > 0) {
                    soundFx.playSuccess();
                    restockProduct(
                      product.id,
                      qty,
                      product.categoryId !== 'party' ? restockLocation : 'DISPLAY'
                    );
                    setIsRestockOpen(false);
                  }
                }}
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white font-bold text-xs rounded-xl shadow-md shadow-pink-600/20 active:scale-95 transition-all text-center cursor-pointer"
              >
                ✓ បញ្ជាក់ការថែមស្តុក
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ProductCard = React.memo(ProductCardComponent);
