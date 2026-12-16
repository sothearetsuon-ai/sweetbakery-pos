import React, { useState, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Plus, DollarSign, Sparkles, Trash2, Star, Check, Loader2, Camera, Barcode } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBakery } from '../../context/BakeryContext';
import { t } from '../../utils/translations';
import { soundFx } from '../../utils/audio';
import { compressImageFile } from '../../utils/imageCompressor';
import { CameraCaptureModal } from '../common/CameraCaptureModal';
import { getProductImageUrl } from '../../utils/imagePath';
import { getUnifiedCakeFlavors, normalizeCakeFlavor } from '../../utils/flavorUtils';
import { Product, ProductDisplayTarget } from '../../types';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  defaultCategoryId?: string;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  defaultCategoryId,
}) => {
  const {
    lang,
    categories,
    addProduct,
    updateProduct,
    exchangeRate,
    flavors,
    unavailableFlavors,
    deletedFlavorIds,
    flavorOverrides,
  } = useBakery();
  const text = t[lang];

  const unifiedFlavors = React.useMemo(
    () => getUnifiedCakeFlavors(flavors, unavailableFlavors, deletedFlavorIds, flavorOverrides),
    [flavors, unavailableFlavors, deletedFlavorIds, flavorOverrides]
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameKh, setNameKh] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [useCustomName, setUseCustomName] = useState(false);
  const [barcode, setBarcode] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId || 'birthday');
  const [flavor, setFlavor] = useState('');
  const [priceKhr, setPriceKhr] = useState('');
  const [costPriceKhr, setCostPriceKhr] = useState('');
  const [stockQty, setStockQty] = useState('');
  const [displayQty, setDisplayQty] = useState('');
  const [freezerQty, setFreezerQty] = useState('');
  const [unit, setUnit] = useState(defaultCategoryId === 'party' ? 'ដុំ' : 'នំ');
  const [description, setDescription] = useState('');
  const [displayTarget, setDisplayTarget] = useState<ProductDisplayTarget>('SHOWCASE');
  
  const isParty = categoryId === 'party';

  // Multi-image state
  const [images, setImages] = useState<string[]>([]);
  const [primaryIndex, setPrimaryIndex] = useState<number>(0);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerateBarcode = () => {
    soundFx.playPop();
    const randomBarcode = '884' + Math.floor(1000000 + Math.random() * 9000000);
    setBarcode(randomBarcode);
  };

  React.useEffect(() => {
    if (productToEdit) {
      setNameKh(productToEdit.nameKh || '');
      setNameEn(productToEdit.nameEn || '');
      setBarcode(productToEdit.barcode || '');
      setCategoryId(productToEdit.categoryId || 'birthday');
      setFlavor(productToEdit.flavor || (productToEdit.categoryId !== 'party' ? normalizeCakeFlavor(productToEdit.nameKh || '') : ''));
      const khr = productToEdit.priceKhr ?? Math.round(productToEdit.priceUsd * exchangeRate);
      setPriceKhr(khr > 0 ? String(khr) : '');
      const costKhr = productToEdit.costPriceKhr ?? Math.round((productToEdit.costPriceUsd || 0) * exchangeRate);
      setCostPriceKhr(costKhr > 0 ? String(costKhr) : '');
      const hasSplit = productToEdit.displayQty !== undefined || productToEdit.freezerQty !== undefined;
      const dQty = hasSplit ? (productToEdit.displayQty ?? 0) : (productToEdit.stockQty ?? 0);
      const fQty = hasSplit ? (productToEdit.freezerQty ?? 0) : 0;
      setDisplayQty(String(dQty));
      setFreezerQty(String(fQty));
      setStockQty(productToEdit.stockQty !== undefined && productToEdit.stockQty !== null ? String(productToEdit.stockQty) : '');
      setUnit(productToEdit.unit || 'នំ');
      setDescription(productToEdit.description || '');
      setDisplayTarget(productToEdit.displayTarget || 'SHOWCASE');
      const prodImages = productToEdit.images && productToEdit.images.length > 0
        ? productToEdit.images
        : productToEdit.imageUrl
        ? [productToEdit.imageUrl]
        : [];
      setImages(prodImages);
      setPrimaryIndex(0);
    } else {
      setNameKh('');
      setNameEn('');
      setBarcode('');
      setCategoryId(defaultCategoryId || 'birthday');
      setFlavor('');
      setPriceKhr('');
      setCostPriceKhr('');
      setDisplayQty('');
      setFreezerQty('');
      setStockQty('');
      setUnit(defaultCategoryId === 'party' ? 'ដុំ' : 'នំ');
      setDescription('');
      setDisplayTarget('SHOWCASE');
      setImages([]);
      setPrimaryIndex(0);
    }
  }, [productToEdit, isOpen, exchangeRate, defaultCategoryId]);

  if (!isOpen) return null;

  const numPriceKhr = parseInt(priceKhr, 10) || 0;
  const numPriceUsd = Number((numPriceKhr / exchangeRate).toFixed(2));
  const numCostKhr = parseInt(costPriceKhr, 10) || 0;
  const numCostUsd = Number((numCostKhr / exchangeRate).toFixed(2));

  // Handle Multi-File Upload from Computer with auto-compression
  const handleMultipleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    soundFx.playPop();
    setIsCompressing(true);
    try {
      const compressionPromises = files.map((file) => compressImageFile(file, 800, 800, 0.82));
      const compressedImages = await Promise.all(compressionPromises);
      setImages((prev) => [...compressedImages, ...prev]);
      setPrimaryIndex(0);
      if (files.length > 1) {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.6 },
        });
      }
    } catch (err) {
      console.error('Error compressing images:', err);
    } finally {
      setIsCompressing(false);
    }
  };

  const removeImage = (indexToRemove: number) => {
    soundFx.playPop();
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    if (primaryIndex === indexToRemove) {
      setPrimaryIndex(0);
    } else if (primaryIndex > indexToRemove) {
      setPrimaryIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameKh.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const primaryImage =
        images[primaryIndex] ||
        images[0] ||
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=500&q=80';

      // Ensure primary image is at the front of images array
      const orderedImages = [
        primaryImage,
        ...images.filter((_, idx) => idx !== primaryIndex),
      ];

      // Save images to server disk for fast loading
      let finalImages = orderedImages;
      try {
        finalImages = await Promise.all(
          orderedImages.map(async (img) => {
            if (img && img.startsWith('data:image/')) {
              try {
                const res = await fetch('/api/upload-image', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ imageBase64: img }),
                });
                if (res.ok) {
                  const d = await res.json();
                  if (d.url) return d.url;
                }
              } catch (e) {
                console.warn('Image upload failed, keeping base64:', e);
              }
            }
            return img;
          })
        );
      } catch (e) {}

      const finalPrimary = finalImages[0] || primaryImage;
      const parsedDisplay = displayQty.trim() !== '' ? Math.max(0, parseInt(displayQty, 10) || 0) : 0;
      const parsedFreezer = freezerQty.trim() !== '' ? Math.max(0, parseInt(freezerQty, 10) || 0) : 0;
      const finalStock = isParty
        ? (stockQty.trim() !== '' ? parseInt(stockQty, 10) || 0 : 0)
        : parsedDisplay + parsedFreezer;
      const resolvedFlavor = !isParty ? (flavor.trim() || normalizeCakeFlavor(nameKh)) : undefined;

      if (productToEdit) {
        await updateProduct({
          ...productToEdit,
          nameKh: nameKh.trim(),
          nameEn: (nameEn || nameKh).trim(),
          barcode: barcode.trim() || undefined,
          categoryId,
          flavor: resolvedFlavor,
          priceUsd: numPriceUsd,
          priceKhr: numPriceKhr,
          costPriceUsd: numCostUsd,
          costPriceKhr: numCostKhr,
          stockQty: finalStock,
          ...(!isParty ? { displayQty: parsedDisplay, freezerQty: parsedFreezer } : {}),
          unit,
          displayTarget,
          description: description.trim(),
          imageUrl: finalPrimary,
          images: finalImages.length > 0 ? finalImages : [finalPrimary],
        });
      } else {
        await addProduct({
          nameKh: nameKh.trim(),
          nameEn: (nameEn || nameKh).trim(),
          barcode: barcode.trim() || undefined,
          categoryId,
          flavor: resolvedFlavor,
          priceUsd: numPriceUsd,
          priceKhr: numPriceKhr,
          costPriceUsd: numCostUsd,
          costPriceKhr: numCostKhr,
          stockQty: finalStock,
          ...(!isParty ? { displayQty: parsedDisplay, freezerQty: parsedFreezer } : {}),
          unit,
          displayTarget,
          description: description.trim(),
          imageUrl: finalPrimary,
          images: finalImages.length > 0 ? finalImages : [finalPrimary],
        });
      }

      soundFx.playSuccess();
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.7 },
      });

      // Reset and close
      setNameKh('');
      setNameEn('');
      setDescription('');
      setImages([]);
      setPrimaryIndex(0);
      onClose();
    } catch (err) {
      console.error('Failed to add product:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentCoverImage = images[primaryIndex] || images[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-rose-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-rose-100/70 flex items-center justify-between bg-gradient-to-r from-rose-50/60 to-pink-50/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-pink-500 to-rose-500 text-white rounded-2xl shadow-md shadow-pink-500/20">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-slate-800 text-base">
                {productToEdit
                  ? (isParty ? 'កែប្រែព័ត៌មានសម្ភារៈតុបតែង (Edit Decoration)' : 'កែប្រែព័ត៌មានមុខទំនិញ / នំ (Edit Product)')
                  : (isParty ? '✨ បញ្ចូលសម្ភារៈតុបតែង & គ្រឿងពិធីថ្មី (Add Party & Decoration)' : 'បញ្ចូលមុខទំនិញ / នំថ្មី & Upload រូបភាព (New Product / Cake)')}
              </h3>
              <p className="text-xs text-slate-500">
                {isParty
                  ? 'បន្ថែមមួកខួបកំណើត, ទៀនលេខ, ទៀនកាំជ្រួច, ស្លាក Happy Birthday, ស្ព្រាយ, កាតជូនពរ...'
                  : (productToEdit ? 'កែប្រែឈ្មោះ តម្លៃថ្លៃដើម/លក់ ប្រភេទ និងរូបភាពទំនិញ' : 'អាច Upload រូបភាពច្រើនជ្រុងក្នុងពេលតែមួយ និងមានចលនាស្លាយស្វ័យប្រវត្តិ')}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundFx.playPop();
              onClose();
            }}
            className="w-8 h-8 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Quick Item Type Switcher: Cake/Beverage vs Party/Decorations */}
          {!productToEdit && (
            <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  soundFx.playPop();
                  if (categoryId === 'party') {
                    setCategoryId('birthday');
                    setUnit('នំ');
                  }
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  !isParty
                    ? 'bg-white text-pink-700 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <span>🎂 មុខនំ & ភេសជ្ជៈ (Cakes & Drinks)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playPop();
                  setCategoryId('party');
                  if (unit === 'នំ') setUnit('ដុំ');
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  isParty
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <span>🎉 សម្ភារៈ & គ្រឿងតុបតែង (Party Supplies)</span>
              </button>
            </div>
          )}

          {/* Target Display Placement: Showcase (POS) vs Catalog Only vs Both */}
          {!isParty && (
            <div className="p-3.5 bg-gradient-to-r from-pink-50/70 via-rose-50/50 to-purple-50/70 rounded-2xl border border-pink-200/80 space-y-2">
              <label className="block text-xs font-black text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span>📍 ទីតាំងបង្ហាញនំ (Display Placement)</span>
                </span>
                <span className="text-[10.5px] font-bold text-pink-600 bg-white px-2 py-0.5 rounded-md border border-pink-200 shadow-2xs">
                  {displayTarget === 'SHOWCASE'
                    ? '🧊 នំដាក់តាំងក្នុងទូរ (POS)'
                    : displayTarget === 'CATALOG'
                    ? '📖 កាតាឡុកសម្រាប់ភ្ញៀវ'
                    : '🌟 ទាំងពីរ (POS & កាតាឡុក)'}
                </span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playPop();
                    setDisplayTarget('SHOWCASE');
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    displayTarget === 'SHOWCASE'
                      ? 'bg-white border-pink-500 shadow-xs ring-2 ring-pink-500/20'
                      : 'bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-black text-xs text-slate-900">
                    <span>🧊 នំតាំងក្នុងទូរ (POS)</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-tight font-medium">
                    សម្រាប់នំមានស្រាប់ក្នុងទូរ បុគ្គលិកគិតលុយលក់ភ្លាមៗ
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playPop();
                    setDisplayTarget('CATALOG');
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    displayTarget === 'CATALOG'
                      ? 'bg-white border-purple-500 shadow-xs ring-2 ring-purple-500/20'
                      : 'bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-black text-xs text-purple-800">
                    <span>📖 កាតាឡុកភ្ញៀវមើល</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-tight font-medium">
                    រូបភាព upload ពីក្រៅ សម្រាប់ភ្ញៀវមើលម៉ូដ (មិនលោតចូល POS)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playPop();
                    setDisplayTarget('BOTH');
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    displayTarget === 'BOTH'
                      ? 'bg-white border-amber-500 shadow-xs ring-2 ring-amber-500/20'
                      : 'bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-black text-xs text-amber-800">
                    <span>🌟 បង្ហាញទាំងពីរ</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-tight font-medium">
                    បង្ហាញទាំងលើផ្ទាំង POS និងលើកាតាឡុកសម្រាប់ភ្ញៀវ
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Multi-Image Upload Box */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                <span>{isParty ? 'រូបភាពសម្ភារៈតុបតែង (Item Photos) *' : 'រូបភាពនំ / ទំនិញ (Item Photos) *'}</span>
              </label>
              {images.length > 0 && (
                <span className="text-[11px] bg-pink-50 text-pink-700 font-bold px-2 py-0.5 rounded-lg border border-pink-200">
                  {images.length} រូបភាព
                </span>
              )}
            </div>

            {/* Dual Upload Options: File Picker & Live Camera */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* File Upload Button */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-3.5 rounded-2xl border-2 border-dashed border-rose-300 hover:border-pink-500 bg-rose-50/40 hover:bg-rose-50/80 transition-all cursor-pointer flex flex-col items-center justify-center group shadow-2xs text-center"
              >
                <div className="w-10 h-10 rounded-2xl bg-white shadow-xs flex items-center justify-center mb-1 text-pink-500 group-hover:scale-110 transition-transform">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-black text-slate-800">
                  {isParty ? 'Upload រូបភាពសម្ភារៈ' : 'Upload រូបភាពនំ'}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  ជ្រើសរើសរូបភាពច្រើនសន្លឹកពី File
                </p>
              </div>

              {/* Live Camera Button */}
              <div
                onClick={() => {
                  soundFx.playPop();
                  setIsCameraOpen(true);
                }}
                className="p-3.5 rounded-2xl border-2 border-dashed border-purple-300 hover:border-purple-500 bg-purple-50/40 hover:bg-purple-50/80 transition-all cursor-pointer flex flex-col items-center justify-center group shadow-2xs text-center"
              >
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 shadow-xs flex items-center justify-center mb-1 text-white group-hover:scale-110 transition-transform">
                  <Camera className="w-5 h-5" />
                </div>
                <p className="text-xs font-black text-purple-900 flex items-center gap-1">
                  <span>📸 ថតរូបផ្ទាល់ពីកាម៉េរ៉ា</span>
                </p>
                <p className="text-[10px] text-purple-600/80 mt-0.5">
                  បើកកាម៉េរ៉ាទូរស័ព្ទ ឬកុំព្យូទ័រថតភ្លាមៗ
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleMultipleImageChange}
              className="hidden"
            />

            {/* Uploaded Images Thumbnails Grid */}
            {images.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>ចុចលើរូបដើម្បីកំណត់ជា **រូបគម្របមុខគេ (Cover)**៖</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-pink-600 hover:text-pink-700 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ បន្ថែមរូបទៀត</span>
                  </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                  {images.map((img, idx) => {
                    const isCover = primaryIndex === idx;
                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          soundFx.playPop();
                          setPrimaryIndex(idx);
                        }}
                        className={`relative aspect-square rounded-xl overflow-hidden border-2 cursor-pointer group shadow-2xs transition-all ${
                          isCover
                            ? 'border-pink-500 ring-2 ring-pink-400/40 scale-102'
                            : 'border-slate-200 hover:border-pink-300'
                        }`}
                      >
                        <img
                          src={getProductImageUrl(img)}
                          alt={`Uploaded ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />

                        {/* Cover Tag */}
                        {isCover && (
                          <div className="absolute top-1 left-1 bg-gradient-to-r from-pink-600 to-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-xs flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            <span>គម្រប</span>
                          </div>
                        )}

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage(idx);
                          }}
                          title="លុបរូបនេះ"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>

                        <div className="absolute bottom-1 right-1 bg-black/40 text-white text-[8px] font-mono px-1 rounded">
                          #{idx + 1}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Product Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isParty ? 'ឈ្មោះសម្ភារៈ / គ្រឿងតុបតែង (ភាសាខ្មែរ) *' : 'ឈ្មោះនំ (ជ្រើសរើសតាមរសជាតិ) *'}
              </label>
              {!isParty && !useCustomName ? (
                <div className="space-y-1.5">
                  <select
                    required
                    value={nameKh}
                    onChange={(e) => {
                      const val = e.target.value;
                      soundFx.playPop();
                      if (val === '__CUSTOM__') {
                        setUseCustomName(true);
                        setNameKh('');
                        return;
                      }
                      setNameKh(val);
                      setFlavor(val);
                      const matched = unifiedFlavors.find((f) => f.nameKh === val);
                      if (matched?.nameEn) {
                        setNameEn(matched.nameEn);
                      }
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 font-bold bg-white"
                  >
                    <option value="">-- ជ្រើសរើសរសជាតិនំ --</option>
                    {unifiedFlavors.map((fl) => (
                      <option key={fl.id} value={fl.nameKh}>
                        {fl.icon} {fl.nameKh} ({fl.nameEn})
                      </option>
                    ))}
                    <option value="__CUSTOM__">✏️ វាយឈ្មោះនំដោយខ្លួនឯង...</option>
                  </select>
                </div>
              ) : (
                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    placeholder={isParty ? 'ឧ. មួកខួបកំណើត, ទៀនលេខ 0-9, ស្ព្រាយបាញ់ព្រិល...' : 'ឧ. នំខេកសូកូឡាស្ត្រប៊ែរី'}
                    value={nameKh}
                    onChange={(e) => setNameKh(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 font-medium"
                  />
                  {!isParty && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playPop();
                        setUseCustomName(false);
                      }}
                      className="text-[11px] font-bold text-pink-600 hover:underline cursor-pointer"
                    >
                      ↩ ត្រឡប់ទៅជ្រើសរើសពីរសជាតិនំវិញ
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isParty ? 'ឈ្មោះសម្ភារៈ (English)' : 'ឈ្មោះនំ / ទំនិញ (English)'}
              </label>
              <input
                type="text"
                placeholder={isParty ? 'e.g. Birthday Party Hat, Number Candle...' : 'e.g. Chocolate Strawberry Cake'}
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
              />
            </div>
          </div>

          {/* Category & Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isParty ? 'ប្រភេទសម្ភារៈ (Category)' : 'ប្រភេទនំ / ទំនិញ (Category)'}
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  const newCat = e.target.value;
                  setCategoryId(newCat);
                  if (newCat === 'party' && unit === 'នំ') {
                    setUnit('ដុំ');
                  }
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 font-semibold"
              >
                {categories
                  .filter((c) => c.id !== 'all')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id === 'party'
                        ? '🎉 សម្ភារៈ & គ្រឿងតុបតែង (Party Supplies)'
                        : (lang === 'km' ? c.nameKh : c.nameEn)}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ឯកតា (Unit)</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
              >
                <option value="ដុំ">ដុំ (Piece / Pastry)</option>
                <option value="ប្រអប់">ប្រអប់ (Box)</option>
                <option value="កញ្ចប់">កញ្ចប់ (Pack)</option>
                <option value="ដើម">ដើម (Candle / Stem)</option>
                <option value="សន្លឹក">សន្លឹក (Card / Topper)</option>
                <option value="នំ">នំ (Cake)</option>
                <option value="ចំណិត">ចំណិត (Slice)</option>
                <option value="កែវ">កែវ (Cup / Drink)</option>
                <option value="ឈុត">ឈុត (Set)</option>
              </select>
            </div>
          </div>

          {/* Barcode & SKU Field */}
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <div className="flex items-center justify-between mb-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Barcode className="w-4 h-4 text-pink-600" />
                <span>លេខកូដបាកូដ / Barcode (SKU)</span>
              </label>
              <button
                type="button"
                onClick={handleGenerateBarcode}
                className="text-[11px] text-pink-600 hover:text-pink-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                title="បង្កើតលេខកូដបាកូដចៃដន្យថ្មី"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>បង្កើតកូដអូតូ (Auto Gen)</span>
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="ស្កេនបាកូដ ឬវាយលេខកូដ (ឧ. 884123456789)"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm font-mono font-bold text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 placeholder:font-normal placeholder:text-slate-400"
              />
              <Barcode className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              * អាចយកម៉ាស៊ីនស្កេនបាញ់បញ្ចូលត្រង់នេះ ឬពេលលក់លើ POS អាចស្កេនបាកូដបញ្ចូលកន្ត្រកភ្លាមៗ
            </p>
          </div>

          {/* Prices & Stock (KHR ៛ FIRST) */}
          <div className={`grid grid-cols-1 ${isParty ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3`}>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  តម្លៃលក់ (៛ KHR)
                </label>
                <span className="text-[10px] text-slate-400 font-medium">(ទទេរ = 0)</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  value={priceKhr}
                  onChange={(e) => setPriceKhr(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 text-sm font-black text-pink-600 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 placeholder:text-slate-300"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                  ៛
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                ~ ${numPriceUsd.toFixed(2)} USD
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  ថ្លៃដើមផលិត (៛ KHR)
                </label>
                <span className="text-[10px] text-slate-400 font-medium">(មិនបង្ខំ)</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  value={costPriceKhr}
                  onChange={(e) => setCostPriceKhr(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 text-sm font-bold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 placeholder:text-slate-300"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                  ៛
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                ~ ${numCostUsd.toFixed(2)} USD
              </div>
            </div>

            {isParty && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    ចំនួនក្នុងស្តុក
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">(ទទេរ = 0)</span>
                </div>
                <input
                  type="number"
                  step="1"
                  placeholder="0"
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-bold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 placeholder:text-slate-300"
                />
              </div>
            )}
          </div>

          {/* Flavor & Display Cabinet vs Freezer Quantities (for Cakes/Bakery) */}
          {!isParty && (
            <div className="p-3.5 bg-gradient-to-br from-sky-50/70 via-white to-pink-50/60 rounded-2xl border border-sky-200/80 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <span>🍰 រសជាតិនំ & ចំនួនស្តុកតាមទូរ (Display vs Freezer)</span>
                </label>
                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  សរុប៖ {(parseInt(displayQty || '0', 10) || 0) + (parseInt(freezerQty || '0', 10) || 0)} {unit}
                </span>
              </div>

              {/* Cake Flavor Selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  ប្រភេទរសជាតិនំ (Cake Flavor)
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={flavor}
                    onChange={(e) => {
                      soundFx.playPop();
                      setFlavor(e.target.value);
                      if (!nameKh.trim()) {
                        setNameKh(e.target.value);
                      }
                    }}
                    className="flex-1 px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
                  >
                    <option value="">-- ជ្រើសរើសរសជាតិ (ឬទាញពីឈ្មោះអូតូ) --</option>
                    {unifiedFlavors.map((fl) => (
                      <option key={fl.id} value={fl.nameKh}>
                        {fl.icon} {fl.nameKh} ({fl.nameEn})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Display Cabinet vs Freezer Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2.5 bg-white rounded-xl border border-pink-200/90 shadow-2xs">
                  <label className="block text-[11px] font-black text-pink-700 mb-1">
                    🪟 ចំនួនក្នុងទូរតាំង (Display)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    value={displayQty}
                    onChange={(e) => setDisplayQty(e.target.value)}
                    className="w-full px-3 py-1.5 text-base font-black text-pink-600 bg-rose-50/40 border border-rose-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 text-center"
                  />
                </div>

                <div className="p-2.5 bg-white rounded-xl border border-sky-200/90 shadow-2xs">
                  <label className="block text-[11px] font-black text-sky-700 mb-1">
                    ❄️ ចំនួនក្នុងទូកក (Freezer)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    value={freezerQty}
                    onChange={(e) => setFreezerQty(e.target.value)}
                    className="w-full px-3 py-1.5 text-base font-black text-sky-600 bg-sky-50/40 border border-sky-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-center"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ការពិពណ៌នានំ / គ្រឿងផ្សំពិសេស
            </label>
            <input
              type="text"
              placeholder="ឧ. សាច់នំទន់ ស្រោបក្រែមស្រស់ និងផ្លែឈើស្រស់..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
            />
          </div>

          {/* Footer actions */}
          <div className="pt-4 border-t border-rose-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-6 py-2.5 bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white text-xs font-black rounded-2xl shadow-lg shadow-pink-600/25 flex items-center gap-2 transition-all active:scale-95 ${
                isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin stroke-[2.5]" />
                  <span>កំពុងរក្សាទុក...</span>
                </>
              ) : productToEdit ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>រក្សាទុកការកែប្រែ</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{isParty ? '✨ រក្សាទុកសម្ភារៈតុបតែង' : '✨ រក្សាទុកមុខនំថ្មី'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Live Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(capturedBase64) => {
          setImages((prev) => [capturedBase64, ...prev]);
          setPrimaryIndex(0);
        }}
        title="ថតរូបភាពនំផ្ទាល់ (Cake Photo)"
        subtitle="ថតរូបនំជាក់ស្តែងពីកាម៉េរ៉ាដើម្បីដាក់លក់ និងបង្ហាញក្នុងប្រព័ន្ធ"
      />
    </div>
  );
};
