import React, { useState, useMemo } from 'react';
import {
  Plus,
  Minus,
  Snowflake,
  Store,
  ArrowRightLeft,
  Trash2,
  Pencil,
  Check,
  X,
  RefreshCw,
  Cake,
  Search,
  DollarSign,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBakery } from '../../context/BakeryContext';
import { CabinetCakeStock } from '../../types';
import { soundFx } from '../../utils/audio';
import { roundKhr } from '../../utils/currencyUtils';
import {
  getUnifiedCakeFlavors,
  getFlavorEmoji,
  normalizeCakeFlavor,
} from '../../utils/flavorUtils';

const QUICK_PRICE_PRESETS_KHR = [15000, 20000, 25000, 30000, 35000, 40000, 50000, 60000, 80000, 100000];

export const CabinetFreezerBoard: React.FC = () => {
  const {
    products,
    sales,
    exchangeRate,
    flavors,
    unavailableFlavors,
    deletedFlavorIds,
    flavorOverrides,
    cabinetCakeStocks,
    upsertCabinetCakeStock,
    adjustCabinetCakeStock,
    transferCabinetCakeStock,
    deleteCabinetCakeStock,
  } = useBakery();

  const unifiedFlavors = useMemo(
    () => getUnifiedCakeFlavors(flavors, unavailableFlavors, deletedFlavorIds, flavorOverrides),
    [flavors, unavailableFlavors, deletedFlavorIds, flavorOverrides]
  );

  // Filters & Form Modal State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFlavorFilter, setSelectedFlavorFilter] = useState<string>('ALL');
  const [selectedPriceFilter, setSelectedPriceFilter] = useState<number | 'ALL'>('ALL');
  const [viewMode, setViewMode] = useState<'by_flavor' | 'by_price'>('by_flavor');
  const [showDailySummary, setShowDailySummary] = useState<boolean>(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CabinetCakeStock | null>(null);
  const [formFlavor, setFormFlavor] = useState('');
  const [formCustomFlavor, setFormCustomFlavor] = useState('');
  const [formPriceKhr, setFormPriceKhr] = useState('20000');
  const [formDisplayQty, setFormDisplayQty] = useState('0');
  const [formFreezerQty, setFormFreezerQty] = useState('0');
  const [formMinAlert, setFormMinAlert] = useState('2');
  const [formNote, setFormNote] = useState('');
  const [itemToDelete, setItemToDelete] = useState<CabinetCakeStock | null>(null);

  const openAddForm = (presetFlavor?: string, presetPrice?: number) => {
    soundFx.playPop();
    setEditingEntry(null);
    setFormFlavor(presetFlavor || unifiedFlavors[0]?.nameKh || 'សូកូឡា');
    setFormCustomFlavor('');
    setFormPriceKhr(presetPrice ? String(presetPrice) : '20000');
    setFormDisplayQty('0');
    setFormFreezerQty('0');
    setFormMinAlert('2');
    setFormNote('');
    setIsFormOpen(true);
  };

  const openEditForm = (entry: CabinetCakeStock) => {
    soundFx.playPop();
    setEditingEntry(entry);
    const inList = unifiedFlavors.some((f) => normalizeCakeFlavor(f.nameKh) === normalizeCakeFlavor(entry.flavor));
    if (inList) {
      setFormFlavor(normalizeCakeFlavor(entry.flavor));
      setFormCustomFlavor('');
    } else {
      setFormFlavor('__CUSTOM__');
      setFormCustomFlavor(entry.flavor);
    }
    setFormPriceKhr(String(entry.priceKhr));
    setFormDisplayQty(String(entry.displayQty));
    setFormFreezerQty(String(entry.freezerQty));
    setFormMinAlert(String(entry.minAlertQty ?? 2));
    setFormNote(entry.note || '');
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenFlavor =
      formFlavor === '__CUSTOM__' ? formCustomFlavor.trim() : formFlavor.trim();
    const cleanFlavor = normalizeCakeFlavor(chosenFlavor);
    const priceKhrNum = roundKhr(parseInt(formPriceKhr, 10) || 0);
    if (!cleanFlavor || priceKhrNum <= 0) return;

    const matchedFlavorObj = unifiedFlavors.find(
      (f) => normalizeCakeFlavor(f.nameKh) === cleanFlavor
    );

    upsertCabinetCakeStock({
      id: editingEntry?.id,
      flavor: cleanFlavor,
      flavorEn: matchedFlavorObj?.nameEn,
      priceKhr: priceKhrNum,
      priceUsd: Number((priceKhrNum / exchangeRate).toFixed(2)),
      displayQty: Math.max(0, parseInt(formDisplayQty, 10) || 0),
      freezerQty: Math.max(0, parseInt(formFreezerQty, 10) || 0),
      minAlertQty: Math.max(0, parseInt(formMinAlert, 10) || 2),
      note: formNote.trim() || undefined,
    });

    soundFx.playSuccess();
    confetti({ particleCount: 40, spread: 55, origin: { y: 0.65 } });
    setIsFormOpen(false);
    setEditingEntry(null);
  };

  // Import flavor + price tiers automatically from existing showcase cake products
  const handleSyncFromProducts = () => {
    soundFx.playPop();
    const cakeProducts = products.filter(
      (p) => p.categoryId === 'birthday' || p.categoryId === 'slices' || p.categoryId === 'pastries'
    );
    const combos = new Map<
      string,
      { flavor: string; priceKhr: number; displayQty: number; freezerQty: number }
    >();

    cakeProducts.forEach((p) => {
      const fl = normalizeCakeFlavor(p.flavor || p.nameKh || '');
      const priceKhr = roundKhr(p.priceKhr ?? p.priceUsd * exchangeRate);
      if (!fl || priceKhr <= 0) return;
      const key = `${fl}__${priceKhr}`;
      const hasSplit = p.displayQty !== undefined || p.freezerQty !== undefined;
      const dQty = hasSplit ? (p.displayQty ?? 0) : 0;
      const fQty = hasSplit ? (p.freezerQty ?? 0) : 0;

      const existing = combos.get(key);
      if (existing) {
        existing.displayQty += dQty;
        existing.freezerQty += fQty;
      } else {
        combos.set(key, {
          flavor: fl,
          priceKhr,
          displayQty: dQty,
          freezerQty: fQty,
        });
      }
    });

    let addedCount = 0;
    combos.forEach((combo) => {
      const alreadyExists = cabinetCakeStocks.some(
        (c) =>
          normalizeCakeFlavor(c.flavor) === combo.flavor &&
          roundKhr(c.priceKhr) === combo.priceKhr
      );
      if (!alreadyExists) {
        upsertCabinetCakeStock({
          flavor: combo.flavor,
          priceKhr: combo.priceKhr,
          priceUsd: Number((combo.priceKhr / exchangeRate).toFixed(2)),
          displayQty: combo.displayQty,
          freezerQty: combo.freezerQty,
          minAlertQty: 2,
        });
        addedCount++;
      }
    });

    soundFx.playSuccess();
    if (addedCount > 0) {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.65 } });
    }
  };

  // Distinct available flavors & prices for filters
  const distinctFlavors = useMemo(() => {
    const set = new Set<string>();
    cabinetCakeStocks.forEach((c) => set.add(normalizeCakeFlavor(c.flavor)));
    return Array.from(set);
  }, [cabinetCakeStocks]);

  const distinctPrices = useMemo(() => {
    const set = new Set<number>();
    cabinetCakeStocks.forEach((c) => set.add(roundKhr(c.priceKhr)));
    return Array.from(set).sort((a, b) => a - b);
  }, [cabinetCakeStocks]);

  // Filtered entries
  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cabinetCakeStocks
      .filter((item) => {
        const fl = normalizeCakeFlavor(item.flavor);
        const matchSearch =
          !q ||
          fl.toLowerCase().includes(q) ||
          (item.flavorEn && item.flavorEn.toLowerCase().includes(q)) ||
          String(item.priceKhr).includes(q) ||
          (item.note && item.note.toLowerCase().includes(q));
        if (!matchSearch) return false;
        if (selectedFlavorFilter !== 'ALL' && fl !== selectedFlavorFilter) return false;
        if (selectedPriceFilter !== 'ALL' && roundKhr(item.priceKhr) !== selectedPriceFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const flCmp = normalizeCakeFlavor(a.flavor).localeCompare(normalizeCakeFlavor(b.flavor));
        if (flCmp !== 0) return flCmp;
        return a.priceKhr - b.priceKhr;
      });
  }, [cabinetCakeStocks, searchQuery, selectedFlavorFilter, selectedPriceFilter]);

  // Global Totals
  const totals = useMemo(() => {
    return filteredEntries.reduce(
      (acc, item) => {
        const d = item.displayQty || 0;
        const f = item.freezerQty || 0;
        acc.displayQty += d;
        acc.freezerQty += f;
        acc.totalQty += d + f;
        acc.displayValueKhr += d * (item.priceKhr || 0);
        acc.freezerValueKhr += f * (item.priceKhr || 0);
        acc.totalValueKhr += (d + f) * (item.priceKhr || 0);
        if (d <= (item.minAlertQty ?? 1)) acc.lowDisplayCount += 1;
        return acc;
      },
      {
        displayQty: 0,
        freezerQty: 0,
        totalQty: 0,
        displayValueKhr: 0,
        freezerValueKhr: 0,
        totalValueKhr: 0,
        lowDisplayCount: 0,
      }
    );
  }, [filteredEntries]);

  // Group by Flavor
  const groupedByFlavor = useMemo(() => {
    const map = new Map<
      string,
      {
        flavor: string;
        items: CabinetCakeStock[];
        displayQty: number;
        freezerQty: number;
        totalValueKhr: number;
      }
    >();

    filteredEntries.forEach((item) => {
      const fl = normalizeCakeFlavor(item.flavor);
      const group = map.get(fl) || {
        flavor: fl,
        items: [],
        displayQty: 0,
        freezerQty: 0,
        totalValueKhr: 0,
      };
      group.items.push(item);
      group.displayQty += item.displayQty || 0;
      group.freezerQty += item.freezerQty || 0;
      group.totalValueKhr += ((item.displayQty || 0) + (item.freezerQty || 0)) * (item.priceKhr || 0);
      map.set(fl, group);
    });

    return Array.from(map.values());
  }, [filteredEntries]);

  // Group by Price Tier
  const groupedByPrice = useMemo(() => {
    const map = new Map<
      number,
      {
        priceKhr: number;
        items: CabinetCakeStock[];
        displayQty: number;
        freezerQty: number;
        totalValueKhr: number;
      }
    >();

    filteredEntries.forEach((item) => {
      const pk = roundKhr(item.priceKhr || 0);
      const group = map.get(pk) || {
        priceKhr: pk,
        items: [],
        displayQty: 0,
        freezerQty: 0,
        totalValueKhr: 0,
      };
      group.items.push(item);
      group.displayQty += item.displayQty || 0;
      group.freezerQty += item.freezerQty || 0;
      group.totalValueKhr += ((item.displayQty || 0) + (item.freezerQty || 0)) * pk;
      map.set(pk, group);
    });

    return Array.from(map.values()).sort((a, b) => a.priceKhr - b.priceKhr);
  }, [filteredEntries]);

  // Daily Summary: Today's Display, Freezer, Sold Today & Remaining by Flavor
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const dailySummaryByFlavor = useMemo(() => {
    const map = new Map<
      string,
      { flavor: string; displayQty: number; freezerQty: number; soldTodayQty: number }
    >();

    cabinetCakeStocks.forEach((c) => {
      const fl = normalizeCakeFlavor(c.flavor);
      const row = map.get(fl) || { flavor: fl, displayQty: 0, freezerQty: 0, soldTodayQty: 0 };
      row.displayQty += c.displayQty || 0;
      row.freezerQty += c.freezerQty || 0;
      map.set(fl, row);
    });

    sales.forEach((s) => {
      const saleDate = (s.createdAt || '').slice(0, 10);
      if (saleDate !== todayStr) return;
      (s.items || []).forEach((item) => {
        if (!item.quantity || item.quantity <= 0) return;
        const matchedProd = products.find((p) => p.id === item.productId);
        if (matchedProd && matchedProd.categoryId === 'party') return;
        const fl = normalizeCakeFlavor(matchedProd?.flavor || matchedProd?.nameKh || item.nameKh || '');
        if (!fl) return;
        const row = map.get(fl) || { flavor: fl, displayQty: 0, freezerQty: 0, soldTodayQty: 0 };
        row.soldTodayQty += item.quantity;
        map.set(fl, row);
      });
    });

    return Array.from(map.values()).sort((a, b) => a.flavor.localeCompare(b.flavor));
  }, [cabinetCakeStocks, sales, products, todayStr]);

  const totalSoldToday = useMemo(
    () => dailySummaryByFlavor.reduce((sum, r) => sum + r.soldTodayQty, 0),
    [dailySummaryByFlavor]
  );

  const renderStockRow = (item: CabinetCakeStock, showFlavorLabel: boolean) => {
    const dQty = item.displayQty || 0;
    const fQty = item.freezerQty || 0;
    const total = dQty + fQty;
    const minAlert = item.minAlertQty ?? 1;
    const isDisplayEmpty = dQty === 0;
    const isDisplayLow = dQty > 0 && dQty <= minAlert;
    const emoji = getFlavorEmoji(item.flavor);
    const priceUsd = (item.priceKhr || 0) / exchangeRate;

    return (
      <div
        key={item.id}
        className={`p-3 sm:px-4 sm:py-3 rounded-2xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
          isDisplayEmpty && fQty > 0
            ? 'bg-amber-50/40 border-amber-200/80'
            : isDisplayEmpty
            ? 'bg-rose-50/30 border-rose-200/80'
            : 'bg-white border-slate-200/80 hover:border-pink-200'
        }`}
      >
        {/* Left: Flavor & Price Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-50 to-amber-50 border border-pink-100 flex items-center justify-center text-xl shrink-0">
            {emoji}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {showFlavorLabel && (
                <span className="font-black text-slate-900 text-sm">
                  {normalizeCakeFlavor(item.flavor)}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-lg bg-pink-50 text-pink-700 border border-pink-200 font-black text-xs">
                {item.priceKhr.toLocaleString()} ៛
                <span className="text-[10px] text-pink-500 font-semibold ml-1">
                  (${priceUsd.toFixed(2)})
                </span>
              </span>
              {item.note && (
                <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                  {item.note}
                </span>
              )}
              {isDisplayEmpty && fQty > 0 && (
                <span className="text-[10px] font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  អស់ទូរតាំង (មានក្នុងទូកក {fQty})
                </span>
              )}
              {isDisplayLow && (
                <span className="text-[10px] font-bold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
                  ទូរតាំងជិតអស់
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 font-semibold mt-0.5">
              សរុបទាំងអស់៖ <span className="text-slate-700 font-black">{total} នំ</span> • តម្លៃសរុប{' '}
              <span className="text-emerald-600 font-bold">
                {(total * item.priceKhr).toLocaleString()} ៛
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick Stepper Controls (Display | Freezer | Transfer | Edit/Delete) */}
        <div className="flex items-center flex-wrap gap-2 sm:gap-3">
          {/* Display Cabinet Counter (ទូរតាំង) */}
          <div className="flex items-center gap-1.5 bg-pink-50/70 border border-pink-200 rounded-xl px-2 py-1">
            <span className="text-[10.5px] font-black text-pink-700 flex items-center gap-1 mr-1">
              <Store className="w-3.5 h-3.5" />
              <span>ទូរតាំង</span>
            </span>
            <button
              type="button"
              onClick={() => {
                soundFx.playPop();
                adjustCabinetCakeStock(item.id, 'DISPLAY', -1);
              }}
              disabled={dQty <= 0}
              className="w-7 h-7 rounded-lg bg-white border border-pink-200 text-pink-700 hover:bg-pink-600 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer active:scale-95"
              title="ដក 1 ពីទូរតាំង"
            >
              <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
            <span className="w-8 text-center font-black text-sm text-pink-700 font-mono">
              {dQty}
            </span>
            <button
              type="button"
              onClick={() => {
                soundFx.playPop();
                adjustCabinetCakeStock(item.id, 'DISPLAY', 1);
              }}
              className="w-7 h-7 rounded-lg bg-white border border-pink-200 text-pink-700 hover:bg-pink-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95"
              title="បន្ថែម 1 ចូលទូរតាំង"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {/* Freezer Counter (ទូកក) */}
          <div className="flex items-center gap-1.5 bg-sky-50/80 border border-sky-200 rounded-xl px-2 py-1">
            <span className="text-[10.5px] font-black text-sky-700 flex items-center gap-1 mr-1">
              <Snowflake className="w-3.5 h-3.5" />
              <span>ទូកក</span>
            </span>
            <button
              type="button"
              onClick={() => {
                soundFx.playPop();
                adjustCabinetCakeStock(item.id, 'FREEZER', -1);
              }}
              disabled={fQty <= 0}
              className="w-7 h-7 rounded-lg bg-white border border-sky-200 text-sky-700 hover:bg-sky-600 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer active:scale-95"
              title="ដក 1 ពីទូកក"
            >
              <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
            <span className="w-8 text-center font-black text-sm text-sky-700 font-mono">
              {fQty}
            </span>
            <button
              type="button"
              onClick={() => {
                soundFx.playPop();
                adjustCabinetCakeStock(item.id, 'FREEZER', 1);
              }}
              className="w-7 h-7 rounded-lg bg-white border border-sky-200 text-sky-700 hover:bg-sky-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95"
              title="បន្ថែម 1 ចូលទូកក"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {/* Quick Transfer Buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                soundFx.playSuccess();
                transferCabinetCakeStock(item.id, 1, 'FREEZER_TO_DISPLAY');
              }}
              disabled={fQty <= 0}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-gradient-to-r from-sky-500 to-pink-500 hover:brightness-110 text-white shadow-2xs disabled:opacity-35 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer active:scale-95"
              title="យក 1 នំចេញពីទូកក ដាក់ចូលទូរតាំង"
            >
              <span>❄️→🪟</span>
              <span className="hidden sm:inline">ដាក់ទូរតាំង</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playPop();
                transferCabinetCakeStock(item.id, 1, 'DISPLAY_TO_FREEZER');
              }}
              disabled={dQty <= 0}
              className="px-2 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 hover:bg-sky-100 text-slate-600 hover:text-sky-700 border border-slate-200 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-95"
              title="ផ្ទេរ 1 នំពីទូរតាំង ត្រឡប់ចូលទូកក"
            >
              🪟→❄️
            </button>
          </div>

          {/* Edit / Delete */}
          <div className="flex items-center gap-1 ml-auto lg:ml-0">
            <button
              type="button"
              onClick={() => openEditForm(item)}
              className="p-2 rounded-xl bg-amber-50 hover:bg-amber-500 text-amber-700 hover:text-white border border-amber-200 transition-colors cursor-pointer active:scale-95"
              title="កែប្រែ"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playPop();
                setItemToDelete(item);
              }}
              className="p-2 rounded-xl bg-slate-100 hover:bg-rose-600 text-slate-500 hover:text-white border border-slate-200 transition-colors cursor-pointer active:scale-95"
              title="លុបចេញ"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col space-y-3 overflow-hidden">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
        <div className="bg-gradient-to-br from-pink-50 to-rose-50/70 rounded-2xl p-3.5 border border-pink-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-pink-600 to-rose-500 text-white flex items-center justify-center shadow-md shadow-pink-500/20 shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-black text-pink-700 uppercase">
              🪟 នំក្នុងទូរតាំង (Display Cabinet)
            </div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-xl font-black text-slate-900">
                {totals.displayQty} <span className="text-xs font-bold text-slate-500">នំ</span>
              </span>
              <span className="text-xs font-bold text-pink-600">
                ({totals.displayValueKhr.toLocaleString()} ៛)
              </span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-sky-50 to-indigo-50/70 rounded-2xl p-3.5 border border-sky-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 text-white flex items-center justify-center shadow-md shadow-sky-500/20 shrink-0">
            <Snowflake className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-black text-sky-700 uppercase">
              ❄️ នំក្នុងទូកក (Freezer Storage)
            </div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-xl font-black text-slate-900">
                {totals.freezerQty} <span className="text-xs font-bold text-slate-500">នំ</span>
              </span>
              <span className="text-xs font-bold text-sky-600">
                ({totals.freezerValueKhr.toLocaleString()} ៛)
              </span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-50/70 rounded-2xl p-3.5 border border-emerald-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 shrink-0">
            <Cake className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-black text-emerald-700 uppercase">
              🎂 សរុបសល់ ({totals.totalQty} នំ) • លក់ថ្ងៃនេះ: {totalSoldToday} នំ
            </div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-xl font-black text-slate-900">
                {totals.totalQty} <span className="text-xs font-bold text-slate-500">នំ</span>
              </span>
              <span className="text-xs font-bold text-emerald-600">
                ({totals.totalValueKhr.toLocaleString()} ៛)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Summary Table by Flavor (Today's Display, Freezer, Sold, Remaining) */}
      {dailySummaryByFlavor.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFx.playPop();
              setShowDailySummary((prev) => !prev);
            }}
            className="w-full px-4 py-2.5 bg-gradient-to-r from-slate-50 via-rose-50/50 to-sky-50/50 border-b border-slate-200/80 flex items-center justify-between text-xs font-black text-slate-800 cursor-pointer"
          >
            <span>📊 សង្ខេបនំប្រចាំថ្ងៃ ({todayStr}) — ទូរតាំង, ទូកក, លក់ចេញ & សល់សរុបតាមរសជាតិ</span>
            <span className="text-[11px] text-pink-600 font-bold">
              {showDailySummary ? 'បង្រួម ▲' : 'បើកមើល ▼'}
            </span>
          </button>

          {showDailySummary && (
            <div className="overflow-x-auto max-h-48">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100 sticky top-0">
                  <tr>
                    <th className="px-3 py-2">រសជាតិនំ</th>
                    <th className="px-3 py-2 text-center text-pink-700">🪟 ក្នុងទូរតាំង</th>
                    <th className="px-3 py-2 text-center text-sky-700">❄️ ក្នុងទូកក</th>
                    <th className="px-3 py-2 text-center text-amber-700">🛒 លក់ចេញថ្ងៃនេះ</th>
                    <th className="px-3 py-2 text-center text-emerald-700">🎂 សល់សរុប</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dailySummaryByFlavor.map((row) => (
                    <tr key={row.flavor} className="hover:bg-slate-50/70">
                      <td className="px-3 py-1.5 font-bold text-slate-800 flex items-center gap-1.5">
                        <span>{getFlavorEmoji(row.flavor)}</span>
                        <span>{row.flavor}</span>
                      </td>
                      <td className="px-3 py-1.5 text-center font-black text-pink-600">
                        {row.displayQty}
                      </td>
                      <td className="px-3 py-1.5 text-center font-black text-sky-600">
                        {row.freezerQty}
                      </td>
                      <td className="px-3 py-1.5 text-center font-black text-amber-600">
                        {row.soldTodayQty}
                      </td>
                      <td className="px-3 py-1.5 text-center font-black text-emerald-700">
                        {row.displayQty + row.freezerQty}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Main Board Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex-1 flex flex-col">
        {/* Toolbar & Filters */}
        <div className="p-3 bg-slate-50/80 border-b border-slate-200/80 flex flex-col gap-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {/* Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => openAddForm()}
                className="px-3.5 py-2 bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white rounded-xl text-xs font-black shadow-md shadow-pink-500/20 flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>+ បន្ថែមចំនួននំ (រសជាតិ & តម្លៃ)</span>
              </button>

              <button
                type="button"
                onClick={handleSyncFromProducts}
                className="px-3 py-2 bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 rounded-xl text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                title="ទាញរសជាតិ និងតម្លៃនំដែលមានស្រាប់ពីផ្ទាំង POS ចូលតារាងនេះដោយស្វ័យប្រវត្តិ"
              >
                <RefreshCw className="w-3.5 h-3.5 text-sky-600" />
                <span>ទាញរសជាតិ & តម្លៃពីបញ្ជីនំ</span>
              </button>
            </div>

            {/* Grouping Switcher + Search */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playPop();
                    setViewMode('by_flavor');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === 'by_flavor'
                      ? 'bg-pink-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  🍰 តាមរសជាតិ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playPop();
                    setViewMode('by_price');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === 'by_price'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  💵 តាមតម្លៃ
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="ស្វែងរករសជាតិ ឬតម្លៃ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 w-44 sm:w-52"
                />
              </div>
            </div>
          </div>

          {/* Flavor & Price Filter Pills */}
          {(distinctFlavors.length > 0 || distinctPrices.length > 0) && (
            <div className="flex items-center gap-2 flex-wrap text-[11px]">
              <span className="font-bold text-slate-500">រសជាតិ៖</span>
              <button
                type="button"
                onClick={() => setSelectedFlavorFilter('ALL')}
                className={`px-2.5 py-0.5 rounded-full font-bold border cursor-pointer transition-colors ${
                  selectedFlavorFilter === 'ALL'
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                ទាំងអស់
              </button>
              {distinctFlavors.map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setSelectedFlavorFilter(fl)}
                  className={`px-2.5 py-0.5 rounded-full font-bold border cursor-pointer transition-colors flex items-center gap-1 ${
                    selectedFlavorFilter === fl
                      ? 'bg-pink-600 text-white border-pink-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
                  }`}
                >
                  <span>{getFlavorEmoji(fl)}</span>
                  <span>{fl}</span>
                </button>
              ))}

              {distinctPrices.length > 0 && (
                <>
                  <span className="font-bold text-slate-400 pl-2 border-l border-slate-200">
                    តម្លៃ៖
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedPriceFilter('ALL')}
                    className={`px-2.5 py-0.5 rounded-full font-bold border cursor-pointer transition-colors ${
                      selectedPriceFilter === 'ALL'
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    គ្រប់តម្លៃ
                  </button>
                  {distinctPrices.map((pr) => (
                    <button
                      key={pr}
                      type="button"
                      onClick={() => setSelectedPriceFilter(pr)}
                      className={`px-2.5 py-0.5 rounded-full font-bold border cursor-pointer transition-colors ${
                        selectedPriceFilter === pr
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50'
                      }`}
                    >
                      {pr.toLocaleString()} ៛
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Grouped Stock List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {filteredEntries.length === 0 ? (
            <div className="p-8 sm:p-12 text-center space-y-3 bg-gradient-to-b from-slate-50/70 to-white rounded-2xl border border-dashed border-slate-300">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-pink-100 to-sky-100 text-pink-600 flex items-center justify-center text-3xl shadow-inner">
                🍰
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-sm sm:text-base font-black text-slate-800">
                  មិនទាន់មានទិន្នន័យស្តុកនំក្នុងទូរតាំង & ទូកកនៅឡើយទេ
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  ចុច «+ បន្ថែមចំនួននំ» ដើម្បីកំណត់ចំនួននំក្នុងទូរតាំង និងទូកកតាមរសជាតិ & តម្លៃ ឬចុច «ទាញរសជាតិ & តម្លៃពីបញ្ជីនំ» ដើម្បីទាញបញ្ជីនំហាងដោយស្វ័យប្រវត្តិ។
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => openAddForm()}
                  className="px-4 py-2 bg-gradient-to-r from-pink-600 to-rose-500 text-white text-xs font-black rounded-xl shadow-md shadow-pink-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>+ បន្ថែមចំនួននំថ្មី</span>
                </button>
                <button
                  type="button"
                  onClick={handleSyncFromProducts}
                  className="px-4 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-black rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>ទាញពីបញ្ជីនំអូតូ</span>
                </button>
              </div>
            </div>
          ) : viewMode === 'by_flavor' ? (
            groupedByFlavor.map((group) => (
              <div
                key={group.flavor}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/40 overflow-hidden shadow-2xs"
              >
                {/* Flavor Group Header */}
                <div className="px-4 py-2.5 bg-gradient-to-r from-rose-50/90 via-white to-sky-50/70 border-b border-slate-200/80 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{getFlavorEmoji(group.flavor)}</span>
                    <h4 className="font-black text-slate-900 text-sm sm:text-base">
                      រសជាតិ៖ {group.flavor}
                    </h4>
                    <span className="text-[11px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                      {group.items.length} តម្លៃ
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-800 font-black">
                      🪟 ទូរតាំង: {group.displayQty}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 font-black">
                      ❄️ ទូកក: {group.freezerQty}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black">
                      សរុប: {group.displayQty + group.freezerQty} នំ
                    </span>
                    <button
                      type="button"
                      onClick={() => openAddForm(group.flavor)}
                      className="px-2 py-0.5 rounded-lg bg-white hover:bg-pink-600 text-pink-600 hover:text-white border border-pink-200 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>បន្ថែមតម្លៃថ្មី</span>
                    </button>
                  </div>
                </div>

                {/* Price Tiers inside Flavor */}
                <div className="p-2.5 space-y-2">
                  {group.items.map((item) => renderStockRow(item, false))}
                </div>
              </div>
            ))
          ) : (
            groupedByPrice.map((group) => (
              <div
                key={group.priceKhr}
                className="rounded-2xl border border-amber-200/90 bg-amber-50/20 overflow-hidden shadow-2xs"
              >
                {/* Price Tier Header */}
                <div className="px-4 py-2.5 bg-gradient-to-r from-amber-50/90 via-white to-pink-50/70 border-b border-amber-200/80 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-amber-600" />
                    <h4 className="font-black text-slate-900 text-sm sm:text-base">
                      តម្លៃនំ៖ {group.priceKhr.toLocaleString()} ៛{' '}
                      <span className="text-xs text-slate-500 font-semibold">
                        (${(group.priceKhr / exchangeRate).toFixed(2)})
                      </span>
                    </h4>
                    <span className="text-[11px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                      {group.items.length} រសជាតិ
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-800 font-black">
                      🪟 ទូរតាំង: {group.displayQty}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 font-black">
                      ❄️ ទូកក: {group.freezerQty}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black">
                      សរុប: {group.displayQty + group.freezerQty} នំ
                    </span>
                    <button
                      type="button"
                      onClick={() => openAddForm(undefined, group.priceKhr)}
                      className="px-2 py-0.5 rounded-lg bg-white hover:bg-amber-500 text-amber-700 hover:text-white border border-amber-200 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>បន្ថែមរសជាតិថ្មី</span>
                    </button>
                  </div>
                </div>

                {/* Flavor Rows inside Price Tier */}
                <div className="p-2.5 space-y-2">
                  {group.items.map((item) => renderStockRow(item, true))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add / Edit Cabinet & Freezer Entry Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveForm}
            className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-pink-100 space-y-4 my-auto max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between border-b border-rose-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-sky-500 text-white flex items-center justify-center shadow-md">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">
                    {editingEntry
                      ? 'កែប្រែចំនួននំក្នុងទូរតាំង & ទូកក'
                      : 'បញ្ចូលចំនួននំតាមរសជាតិ & តម្លៃ'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    គ្រប់គ្រងចំនួននំក្នុងទូរតាំងលក់ និងទូកកស្តុកបម្រុង
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="w-7 h-7 rounded-full hover:bg-slate-100 text-slate-400 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Flavor Selection */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700">
                🍰 ប្រភេទរសជាតិនំ (Cake Flavor) *
              </label>
              <select
                value={formFlavor}
                onChange={(e) => {
                  soundFx.playPop();
                  setFormFlavor(e.target.value);
                }}
                className="w-full px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
              >
                {unifiedFlavors.map((fl) => (
                  <option key={fl.id} value={normalizeCakeFlavor(fl.nameKh)}>
                    {fl.icon} {normalizeCakeFlavor(fl.nameKh)} ({fl.nameEn})
                  </option>
                ))}
                <option value="__CUSTOM__">✨ បញ្ចូលរសជាតិថ្មីដោយខ្លួនឯង...</option>
              </select>

              {formFlavor === '__CUSTOM__' && (
                <input
                  type="text"
                  required
                  placeholder="វាយឈ្មោះរសជាតិថ្មី (ឧ. អូរីអូឈីស)"
                  value={formCustomFlavor}
                  onChange={(e) => setFormCustomFlavor(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold border border-pink-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                />
              )}
            </div>

            {/* Price Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black text-slate-700">
                  💵 តម្លៃនំ (រៀល KHR) *
                </label>
                <span className="text-[11px] font-bold text-slate-400">
                  ~ ${((parseInt(formPriceKhr, 10) || 0) / exchangeRate).toFixed(2)} USD
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="1000"
                  step="500"
                  required
                  value={formPriceKhr}
                  onChange={(e) => setFormPriceKhr(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 text-base font-black text-pink-600 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                  ៛
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PRICE_PRESETS_KHR.map((pr) => (
                  <button
                    key={pr}
                    type="button"
                    onClick={() => {
                      soundFx.playPop();
                      setFormPriceKhr(String(pr));
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                      parseInt(formPriceKhr, 10) === pr
                        ? 'bg-pink-600 text-white border-pink-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-pink-50'
                    }`}
                  >
                    {pr.toLocaleString()}៛
                  </button>
                ))}
              </div>
            </div>

            {/* Display Qty & Freezer Qty */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-pink-50/60 border border-pink-200">
                <label className="block text-xs font-black text-pink-700 mb-1">
                  🪟 ក្នុងទូរតាំង (Display)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={formDisplayQty}
                  onChange={(e) => setFormDisplayQty(e.target.value)}
                  className="w-full px-3 py-2 text-xl font-black text-pink-600 bg-white border border-pink-200 rounded-xl text-center focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                />
              </div>

              <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200">
                <label className="block text-xs font-black text-sky-700 mb-1">
                  ❄️ ក្នុងទូកក (Freezer)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={formFreezerQty}
                  onChange={(e) => setFormFreezerQty(e.target.value)}
                  className="w-full px-3 py-2 text-xl font-black text-sky-600 bg-white border border-sky-200 rounded-xl text-center focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>
            </div>

            {/* Min Alert & Optional Note */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  ដាស់តឿនពេលទូរតាំងសល់ ≤
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={formMinAlert}
                  onChange={(e) => setFormMinAlert(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  កំណត់ចំណាំ (ទំហំ/ព័ត៌មាន)
                </label>
                <input
                  type="text"
                  placeholder="ឧ. ទំហំ 16cm..."
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                បោះបង់
              </button>
              <button
                type="submit"
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white text-xs font-black rounded-xl shadow-md shadow-pink-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>រក្សាទុក</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-rose-100 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">
                លុបបញ្ជីស្តុកនំនេះមែនទេ?
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {getFlavorEmoji(itemToDelete.flavor)} {itemToDelete.flavor} —{' '}
                {itemToDelete.priceKhr.toLocaleString()} ៛
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer"
              >
                បោះបង់
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playPop();
                  deleteCabinetCakeStock(itemToDelete.id);
                  setItemToDelete(null);
                }}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                យល់ព្រមលុប
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
