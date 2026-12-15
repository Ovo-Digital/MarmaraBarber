import { create } from "zustand";
import type { Customer } from "@/types/customer";
import { apiGetCustomer, apiLogout } from "@/services/api/storefront-api";
import { DEMO_MUSTERI, devGirisiAcik } from "@/lib/demo-customer";

interface AuthState {
  customer: Customer | null;
  loading: boolean;
  hydrated: boolean;
  setCustomer: (customer: Customer | null) => void;
  fetchCustomer: () => Promise<void>;
  logout: () => Promise<void>;
}

/**
 * Geliştirme demo oturumunun izi.
 *
 * Gerçek giriş httpOnly çerezle taşınıyor; sayfa yenilenince `fetchCustomer`
 * çerezden müşteriyi geri alıyor. Demo müşterinin çerezi YOK — o yüzden her
 * yenilemede oturum düşüyordu. Bu bayrak sadece "demo girişi yapılmıştı"
 * bilgisini tutuyor, müşteri verisi saklanmıyor.
 *
 * Üretim derlemesinde `devGirisiAcik()` false olduğu için hiç yazılmıyor,
 * okunsa bile dikkate alınmıyor.
 */
const DEMO_ANAHTAR = "marmara-dev-demo";

function demoIziYaz(acik: boolean) {
  if (!devGirisiAcik() || typeof window === "undefined") return;
  try {
    if (acik) window.localStorage.setItem(DEMO_ANAHTAR, "1");
    else window.localStorage.removeItem(DEMO_ANAHTAR);
  } catch {
    /* localStorage kapalı olabilir (gizli sekme, izin) — demo için kritik değil */
  }
}

function demoIziVarMi(): boolean {
  if (!devGirisiAcik() || typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DEMO_ANAHTAR) === "1";
  } catch {
    return false;
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  customer: null,
  loading: false,
  hydrated: false,
  setCustomer: (customer) => {
    demoIziYaz(customer?.id === DEMO_MUSTERI.id);
    set({ customer, hydrated: true });
  },
  fetchCustomer: async () => {
    if (get().loading) return;
    set({ loading: true });
    try {
      const customer = await apiGetCustomer();
      /* Gerçek oturum yoksa demo izine bak: demo müşteri çerezsiz olduğu için
         yenilemeden sonra ancak böyle geri gelebiliyor. */
      set({ customer: customer ?? (demoIziVarMi() ? DEMO_MUSTERI : null), hydrated: true });
    } catch {
      set({ customer: demoIziVarMi() ? DEMO_MUSTERI : null, hydrated: true });
    } finally {
      set({ loading: false });
    }
  },
  logout: async () => {
    demoIziYaz(false);
    try {
      await apiLogout();
    } catch {
      /* Demo oturumunda sunucuda silinecek çerez yok; çıkış yine de olsun */
    }
    set({ customer: null, hydrated: true });
  },
}));
