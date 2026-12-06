export type Language = 'km' | 'en';

export interface StoreInfo {
  nameKh: string;
  nameEn: string;
  logoUrl?: string;
  phone: string;
  address: string;
  mapsUrl?: string;
  tagline?: string;
  storeId?: string;
  khqrQrImage?: string;
  khqrMerchantName?: string;
  khqrBakongId?: string;
  khqrAccountNumber?: string;
  khqrBankName?: string;
  realStorePin?: string;
  requireRealStorePin?: boolean;
  alwaysRequireLoginOnStartup?: boolean;
  website?: string;
  customerPortalUrl?: string;
  telegramUsername?: string;
  telegramChatLink?: string;
  facebookUrl?: string;
  hotlinePhone?: string;
  chatbotWelcomeMessage?: string;
  hideCustomerPrices?: boolean;
  // In-App Order Promotion Configuration
  appPromoEnabled?: boolean;
  appPromoType?: 'PERCENT' | 'FIXED_KHR';
  appPromoValue?: number;
  appPromoMinSpendKhr?: number;
  appPromoBadgeTextKh?: string;
  appPromoTitleKh?: string;
  appPromoBannerTextKh?: string;
}

export interface Category {
  id: string;
  nameKh: string;
  nameEn: string;
  icon: string;
}

export type ProductDisplayTarget = 'SHOWCASE' | 'CATALOG' | 'BOTH';

export interface Product {
  id: string;
  nameKh: string;
  nameEn: string;
  categoryId: string;
  flavor?: string; // រសជាតិនំ (e.g. 'សូកូឡា', 'ស្ត្រប៊ែរី', 'តយដូង', 'ទុរេន')
  priceUsd: number;
  priceKhr?: number;
  costPriceUsd: number;
  costPriceKhr?: number;
  imageUrl: string;
  images?: string[];
  stockQty: number;
  displayQty?: number; // ចំនួននំក្នុងទូរតាំង (Display Cabinet)
  freezerQty?: number; // ចំនួននំក្នុងទូកក (Freezer Storage)
  unit: string;
  isCustom?: boolean;
  displayTarget?: ProductDisplayTarget; // 'SHOWCASE' = នំដាក់តាំងក្នុងទូរ (ផ្ទាំង POS), 'CATALOG' = កាតាឡុកសម្រាប់ភ្ញៀវមើល, 'BOTH' = ទាំងពីរ
  description?: string;
  barcode?: string;
  recipeId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CabinetCakeStock {
  id: string;
  flavor: string;       // រសជាតិនំ (e.g. 'សូកូឡា', 'ស្ត្រប៊ែរី', 'តយដូង', 'ទុរេន')
  flavorEn?: string;    // English flavor label
  priceKhr: number;     // តម្លៃ (រៀល) e.g. 20000, 30000, 40000
  priceUsd: number;     // តម្លៃ (ដុល្លារ)
  displayQty: number;   // ចំនួននំក្នុងទូរតាំង (Display Showcase)
  freezerQty: number;   // ចំនួននំក្នុងទូកក (Freezer)
  minAlertQty?: number; // ដាស់តឿនពេលទូរតាំងជិតអស់
  note?: string;        // កំណត់ចំណាំ (e.g. ទំហំ / ប្រភេទ)
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedFlavor?: string;
  note?: string;
}

export type OrderStatus = 'PENDING' | 'BAKING' | 'DECORATING' | 'READY' | 'DELIVERED' | 'CANCELLED';

export interface BreadOrderItem {
  nameKh: string;
  nameEn?: string;
  quantity: number;
  unit: string; // 'ដើម', 'ដុំ', 'ថង់', 'ឡូ', 'ប្រអប់'
  pricePerUnitKhr: number;
  pricePerUnitUsd: number;
  totalKhr: number;
  totalUsd: number;
}

export interface CustomCakeOrder {
  id: string;
  orderNumber: string;
  orderType?: 'CAKE' | 'BREAD'; // 'CAKE' = នំខួបកំណើត, 'BREAD' = នំបុ័ង & នំដុត
  customerName: string;
  phone: string;
  pickupDate: string; // YYYY-MM-DD
  pickupTime: string; // HH:mm
  cakeName: string; // Cake Name OR Bread Order Summary
  size: string;
  flavor: string;
  filling?: string;
  inscription: string;
  themeNotes?: string;
  referenceImage?: string;
  breadItems?: BreadOrderItem[];
  packagingOption?: string; // 'ទាំងមូល (Whole)', 'ហាន់ជាបន្ទះ (Sliced)', 'ច្រកថង់មួយៗ (Individual)'
  status: OrderStatus;
  totalUsd: number;
  totalKhr?: number;
  discountUsd?: number;
  discountKhr?: number;
  promoCode?: string;
  depositUsd: number;
  depositKhr?: number;
  paymentMethod: 'CASH_USD' | 'CASH_KHR' | 'KHQR_BAKONG';
  bankSlipImage?: string;
  orderSource?: 'CUSTOMER_ONLINE' | 'POS_STAFF';
  stockDeducted?: boolean;
  stockRestored?: boolean;
  deductedItems?: { productId: string; quantity: number }[];
  deductedAddons?: { addonId: string; quantity: number }[];
  createdAt: string;
}

export interface PartyAddon {
  id: string;
  nameKh: string;
  nameEn?: string;
  priceUsd: number;
  priceKhr?: number;
  stockQty?: number;
  minAlertStock?: number;
}

export interface Ingredient {
  id: string;
  nameKh: string;
  nameEn: string;
  currentStock: number;
  totalUsed?: number;
  unit: string; // 'kg', 'g', 'ml', 'pcs', 'box'
  minAlertStock: number;
  costPerUnitUsd: number;
  costPerUnitKhr?: number;
  supplier?: string;
}

export interface RecipeItem {
  ingredientId?: string;
  nameKh: string;
  nameEn?: string;
  quantity: number; // e.g., 250
  unit: string; // 'g', 'kg', 'ml', 'L', 'pcs', 'box'
  costPerUnitUsd?: number;
  itemCostUsd: number;
  itemCostKhr?: number;
}

export interface Recipe {
  id: string;
  productId?: string;
  cakeNameKh: string;
  cakeNameEn?: string;
  yieldQty: number; // e.g. 1
  yieldUnit: string; // 'នំ', 'ដុំ', 'ប្រអប់', 'pcs'
  items: RecipeItem[];
  packagingCostUsd?: number;
  packagingCostKhr?: number;
  laborCostUsd?: number;
  laborCostKhr?: number;
  overheadCostUsd?: number;
  overheadCostKhr?: number;
  totalCostUsd: number;
  totalCostKhr: number;
  costPerUnitUsd: number;
  costPerUnitKhr: number;
  sellingPriceUsd?: number;
  sellingPriceKhr?: number;
  profitMarginPercent?: number;
  instructions?: string;
  updatedAt?: string;
}

export interface CompletedSale {
  id: string;
  orderNumber: string;
  items: {
    productId: string;
    nameKh: string;
    nameEn: string;
    quantity: number;
    priceUsd: number;
    priceKhr?: number;
    image?: string;
  }[];
  subtotalUsd: number;
  discountUsd: number;
  discountKhr?: number;
  promoCode?: string;
  totalUsd: number;
  totalKhr: number;
  paymentMethod: 'CASH_USD' | 'CASH_KHR' | 'KHQR_BAKONG' | 'SPLIT';
  paidUsd?: number;
  paidKhr?: number;
  changeUsd?: number;
  changeKhr?: number;
  cashierName: string;
  customerName?: string;
  customerPhone?: string;
  isDeposit?: boolean;
  depositKhr?: number;
  depositUsd?: number;
  remainingKhr?: number;
  remainingUsd?: number;
  pickupDate?: string;
  pickupTime?: string;
  notes?: string;
  createdAt: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'PERCENT' | 'FIXED_KHR' | 'FIXED_USD';
  discountValue: number;
  minSpendKhr?: number;
  descriptionKh: string;
  isActive: boolean;
  expiresAt?: string;
  usedCount?: number;
}

export interface CustomerFeedback {
  id: string;
  rating: number; // 1 to 5 stars
  tags?: string[];
  orderNumber?: string;
  comment?: string;
  createdAt: string;
}

export interface Shift {
  id: string;
  cashierName: string;
  startTime: string;
  endTime?: string;
  openingCashUsd: number;
  openingCashKhr: number;
  closingCashUsd?: number;
  closingCashKhr?: number;
  totalSalesUsd: number;
  totalOrdersCount: number;
  status: 'OPEN' | 'CLOSED';
}

export type ExpenseType = 'INGREDIENT' | 'SUPPLY' | 'GENERAL';

export type ExpenseCategory =
  | 'INGREDIENTS'
  | 'PACKAGING'
  | 'SUPPLIES'
  | 'UTILITIES'
  | 'SALARY'
  | 'RENT'
  | 'MAINTENANCE'
  | 'MARKETING'
  | 'TRANSPORTATION'
  | 'OTHER';

export interface Expense {
  id: string;
  itemCode?: string;         // លេខកូដទំនិញ / Barcode / Code (e.g. P0006568, P0004874)
  title: string;
  expenseType?: ExpenseType; // 'INGREDIENT' (ចំណាយគ្រឿងផ្សំ), 'SUPPLY' (ទិញសម្ភារៈ), 'GENERAL' (ចំណាយទូទៅ)
  category: ExpenseCategory;
  ingredientId?: string;     // ភ្ជាប់ទៅគ្រឿងផ្សំក្នុងស្តុក inventory (បើមាន)
  partyAddonId?: string;     // ភ្ជាប់ទៅសម្ភារៈ/គ្រឿងបន្ថែមកម្មវិធី Party Accessories (បើមាន)
  supplier?: string;         // ហាង ឬអ្នកផ្គត់ផ្គង់
  quantity?: number;       // ចំនួន (e.g. 5, 10, 2.5)
  unit?: string;           // ខ្នាត (e.g. គីឡូ, ប្រអប់, ដប, កញ្ចប់, បាវ, ដុំ)
  unitPriceKhr?: number;   // តម្លៃរាយ (៛ KHR)
  unitPriceUsd?: number;   // តម្លៃរាយ ($ USD)
  amountUsd: number;       // សរុប ($ USD)
  amountKhr: number;       // សរុប (៛ KHR)
  paidBy: string;
  paymentMethod: 'CASH_USD' | 'CASH_KHR' | 'BANK_TRANSFER' | 'RESERVE_FUND';
  paymentStatus?: 'PAID' | 'UNPAID'; // 'PAID' (បង់រួច) ឬ 'UNPAID' (មិនទាន់បង់/ជំពាក់)
  dueDate?: string;                 // កាលបរិច្ឆេទផុតកំណត់បង់ប្រាក់ (YYYY-MM-DD)
  remindBeforeDays?: number;        // រំលឹកមុនប៉ុន្មានថ្ងៃ (0 = ចំថ្ងៃ, 1 = មុន ១ ថ្ងៃ, 2, 3...)
  paidAt?: string;                  // កាលបរិច្ឆេទដែលបានទូទាត់រួច
  lastDueAlertDate?: string;        // កាលបរិច្ឆេទចុងក្រោយដែលបានជូនដំណឹង (YYYY-MM-DD) ដើម្បីកុំឱ្យផ្ញើលើសពី ១ ដងក្នុងមួយថ្ងៃ
  isRecurringMonthly?: boolean;     // 🔁 ចំណាយថេរប្រចាំខែ (Auto-repeat every month)
  recurringDayOfMonth?: number;     // ថ្ងៃទីត្រូវបង់ប្រចាំខែ (1-31)
  recurringParentId?: string;       // ID មេសម្រាប់តាមដានវដ្តប្រចាំខែ
  receiptImage?: string;
  notes?: string;
  // Wholesale to Retail Auto-Calculation (ទិញដុំ & គណនាតម្លៃលក់រាយ)
  wholesalePackQty?: number;          // ចំនួនរាយក្នុង ១ ដុំធំ/កេស (e.g. 24, 12, 50)
  wholesalePackUnit?: string;         // ខ្នាតដុំធំ (e.g. 'កេស', 'ឡូ', 'បាវ', 'ប្រអប់ធំ')
  retailUnit?: string;                // ខ្នាតរាយ (e.g. 'ដុំ', 'កំប៉ុង', 'គីឡូ', 'កញ្ចប់')
  retailUnitCostKhr?: number;         // ថ្លៃដើមរាយក្នុង ១ ឯកតា (៛ KHR)
  retailProfitMarginPct?: number;     // ភាគរយចំណេញដែលចង់បាន (e.g. 30%, 50%)
  retailSellingPriceKhr?: number;     // តម្លៃលក់រាយណែនាំ (៛ KHR)
  retailSellingPriceUsd?: number;     // តម្លៃលក់រាយណែនាំ ($ USD)
  date: string;
  createdAt: string;
}

export interface ReserveFundTransaction {
  id: string;
  type: 'WITHDRAW' | 'REPLENISH' | 'ADJUST_TARGET' | 'ADJUST_BALANCE' | 'INITIAL_SET';
  amountKhr: number;
  amountUsd: number;
  reason: string;
  source?: string; // e.g. 'ពីប្រាក់ចំណូលលក់', 'ម្ចាស់ហាងបញ្ចូលបង្គ្រប់', 'ដកទិញទំនិញ/គ្រឿងផ្សំ'
  expenseId?: string;
  performedBy: string;
  date: string;
  createdAt: string;
}

export interface ReserveFund {
  targetAmountKhr: number;
  targetAmountUsd: number;
  currentBalanceKhr: number;
  currentBalanceUsd: number;
  history: ReserveFundTransaction[];
  updatedAt: string;
  isInitialDefault?: boolean;
}

export type StaffRole = 'ADMIN' | 'CASHIER' | 'BAKER' | 'INVENTORY';

export interface StaffPermissions {
  canAccessPos: boolean;
  canAccessShowcase: boolean;
  canAccessCustomOrders: boolean;
  canAccessSalesHistory: boolean;
  canEditSales: boolean;
  canAccessExpenses: boolean;
  canAccessInventory: boolean;
  canAccessReports: boolean;
  canAccessSettings: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  nameEn: string;
  role: StaffRole;
  pinCode: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  permissions: StaffPermissions;
}


export interface NotificationConfig {
  enabled: boolean;
  remindExpenses: boolean;
  expenseReminderTime1: string; // "12:00"
  expenseReminderTime2: string; // "18:00"
  expenseReminderTime3: string; // "20:30"
  remindCakePickup: boolean;
  cakePickupAdvanceMins: number; // 60
  remindLowStock: boolean;
  remindExpenseDueDate?: boolean; // ដាស់តឿនកាលបរិច្ឆេទផុតកំណត់បង់ប្រាក់ចំណាយទូទៅ
  soundEnabled: boolean;
}

export interface BakeryBackupData {
  version: string;
  backupDate: string;
  storeInfo: StoreInfo;
  exchangeRate: number;
  products: Product[];
  categories: Category[];
  flavors: string[];
  customOrders: CustomCakeOrder[];
  ingredients: Ingredient[];
  expenses: Expense[];
  sales: CompletedSale[];
  staffMembers: StaffMember[];
  currentShift: Shift | null;
  recipes?: Recipe[];
  partyAddons?: PartyAddon[];
  cabinetCakeStocks?: CabinetCakeStock[];
}

export interface DemoDeviceVisitor {
  id: string; // Device ID, e.g. 'DEV-8B2A-4F91'
  deviceId: string;
  deviceType: 'MOBILE' | 'TABLET' | 'DESKTOP';
  deviceModel: string;
  browser: string;
  os: string;
  firstVisit: string;
  lastVisit: string;
  visitCount: number;
  screenResolution?: string;
  language?: string;
  userAgent?: string;
}

export interface DemoDevicesSummary {
  totalUniqueDevices: number;
  totalVisits: number;
  mobileCount: number;
  desktopCount: number;
  tabletCount: number;
  lastUpdated: string;
}

export type ChatChannel = 'CUSTOMER' | 'AI_ASSISTANT' | 'STAFF_TEAM';
export type ChatSenderRole = 'CUSTOMER' | 'STAFF' | 'AI' | 'SYSTEM';

export interface ChatMessage {
  id: string;
  channel: ChatChannel;
  sessionId?: string; // Unique for each customer session (e.g. cust-8b42f)
  senderName: string;
  senderRole: ChatSenderRole;
  senderId?: string; // Staff member ID or Customer session ID
  senderAvatar?: string;
  text: string;
  imageUrl?: string;
  timestamp?: string; // e.g. "10:45 AM"
  createdAt: number; // Unix timestamp ms for sorting
  isRead?: boolean;
  customerPhone?: string;
  quickReplies?: string[];
  productRef?: {
    id: string;
    nameKh: string;
    priceKhr?: number;
    priceUsd?: number;
    imageUrl?: string;
  };
}

export interface CustomerChatSession {
  sessionId: string;
  customerName: string;
  customerPhone?: string;
  lastMessage: string;
  lastTimestamp: number;
  unreadCountStaff: number; // Unread count for cashier/admin
  unreadCountCustomer: number; // Unread count for customer
  createdAt: number;
  status: 'ACTIVE' | 'RESOLVED';
}

// ==========================================
// Phase 1: Bakery Wastage & Write-Off Types
// ==========================================
export type WastageReason =
  | 'DAY_END_LEFTOVER'  // សល់ចុងថ្ងៃ
  | 'BURNT_OVERBAKED'   // ខ្លោច / ខូចទ្រង់ទ្រាយពេលដុត
  | 'EXPIRED'           // ផុតកំណត់ / ផ្អូម
  | 'DAMAGED_DISPLAY'   // ខូចខាតពេលតាំងបង្ហាញ / ធ្លាក់
  | 'TASTING_SAMPLE'    // សម្រាប់ភ្ញៀវភ្លក្ស / ញ៉ាំតេស្ត
  | 'OTHER';

export interface WastageRecord {
  id: string;
  productId: string;
  productNameKh: string;
  productNameEn?: string;
  categoryName?: string;
  quantity: number;
  unit: string;
  unitCostUsd: number;
  unitCostKhr: number;
  totalLossUsd: number;
  totalLossKhr: number;
  reason: WastageReason;
  recordedBy: string;
  notes?: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

// ==========================================
// Phase 1: Batch Baking & Production Types
// ==========================================
export interface BatchBakeLog {
  id: string;
  recipeId: string;
  recipeNameKh: string;
  productId?: string;
  productNameKh?: string;
  batchQty: number; // ចំនួនដុត (e.g. 20 នំ)
  unit: string;
  totalCostUsd: number;
  totalCostKhr: number;
  costPerUnitUsd: number;
  costPerUnitKhr: number;
  deductedIngredients: {
    ingredientId: string;
    ingredientNameKh: string;
    quantityUsed: number;
    unit: string;
    costUsd: number;
  }[];
  bakedBy: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

// ==========================================
// Phase 1: Cake Box & Expiry Label Types
// ==========================================
export interface CakeBoxLabelData {
  orderNumber?: string;
  customerName?: string;
  customerPhone?: string;
  cakeName: string;
  size?: string;
  flavor?: string;
  inscription?: string; // អក្សរជូនពរលើនំ
  pickupDate?: string;
  pickupTime?: string;
  mfgDate: string; // ថ្ងៃផលិត YYYY-MM-DD HH:mm
  expiryDate: string; // ថ្ងៃផុតកំណត់ YYYY-MM-DD HH:mm
  shelfLifeDays?: number; // ចំនួនថ្ងៃរក្សាទុក
  storageTemp?: string; // 'រក្សាទុកក្នុងទូរទឹកកក (0°C - 4°C)'
  priceUsd?: number;
  priceKhr?: number;
  qrCodeUrl?: string;
  notes?: string;
}

