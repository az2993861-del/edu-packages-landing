'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { MotionConfig } from 'motion/react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { dictionaries, type TranslationDictionary } from '@/lib/i18n/dictionaries';
import type { CartItem, Language, Product, PublicUser, ThemeMode } from '@/lib/types';

interface GatewayInfo {
  provider: string;
  configured: boolean;
  mode: 'production' | 'sandbox' | 'unconfigured';
}

interface ToastItem {
  id: string;
  kind: 'success' | 'error';
  message: string;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationDictionary;
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  user: PublicUser | null;
  setUser: (u: PublicUser | null) => void;
  hasAdmin: boolean;
  setHasAdmin: (v: boolean) => void;
  authLoading: boolean;
  gateway: GatewayInfo;
  setBearerToken: (token: string | null) => void;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  apiFetch: (input: string, init?: RequestInit) => Promise<Response>;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateCartQty: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  notify: (message: string, kind?: 'success' | 'error') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('fa');
  const [theme, setThemeState] = useState<ThemeMode>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('dark');
  const [user, setUser] = useState<PublicUser | null>(null);
  const [hasAdmin, setHasAdmin] = useState<boolean>(true);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [gateway, setGateway] = useState<GatewayInfo>({
    provider: 'zarinpal',
    configured: false,
    mode: 'unconfigured',
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const memTokenRef = useRef<string | null>(null);

  const notify = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const setBearerToken = useCallback((token: string | null) => {
    memTokenRef.current = token;
  }, []);

  const apiFetch = useCallback(async (input: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers);
    headers.set('X-Requested-With', 'XMLHttpRequest');
    if (memTokenRef.current && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${memTokenRef.current}`);
    }
    return fetch(input, {
      ...init,
      headers,
      credentials: 'include',
    });
  }, []);

  // Initialize language & theme preferences
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const savedLang = localStorage.getItem('talayaban_lang');
        if (savedLang === 'en' || savedLang === 'fa') {
          setLangState(savedLang);
          document.documentElement.lang = savedLang;
          document.documentElement.dir = savedLang === 'fa' ? 'rtl' : 'ltr';
        }
        const savedTheme = localStorage.getItem('talayaban_theme') as ThemeMode | null;
        if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
          setThemeState(savedTheme);
        }
        const guestCartRaw = sessionStorage.getItem('talayaban_guest_cart');
        if (guestCartRaw) {
          const parsed = JSON.parse(guestCartRaw);
          if (Array.isArray(parsed)) setCart(parsed);
        }
      } catch {
        // ignore storage access issues
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply theme class cleanly and watch OS color scheme when set to system
  useEffect(() => {
    const apply = () => {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const effective: 'light' | 'dark' =
        theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;
      setResolvedTheme(effective);
      if (effective === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    const id = requestAnimationFrame(apply);

    if (theme === 'system' && window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', apply);
      return () => {
        cancelAnimationFrame(id);
        mql.removeEventListener('change', apply);
      };
    }
    return () => cancelAnimationFrame(id);
  }, [theme]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      localStorage.setItem('talayaban_lang', nextLang);
    } catch {
      // ignore
    }
    document.documentElement.lang = nextLang;
    document.documentElement.dir = nextLang === 'fa' ? 'rtl' : 'ltr';
  }, []);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
    try {
      localStorage.setItem('talayaban_theme', nextTheme);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  }, [resolvedTheme, setTheme]);

  const syncCartFromServer = useCallback(async () => {
    try {
      const res = await apiFetch('/api/cart');
      if (res.ok) {
        const data = (await res.json()) as { items?: CartItem[] };
        if (Array.isArray(data.items)) {
          setCart(data.items);
        }
      }
    } catch {
      // ignore
    }
  }, [apiFetch]);

  const refreshSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await apiFetch('/api/auth/session');
      if (res.ok) {
        const data = (await res.json()) as {
          user: PublicUser | null;
          hasAdmin: boolean;
          gateway: GatewayInfo;
        };
        setUser(data.user);
        setHasAdmin(data.hasAdmin);
        if (data.gateway) setGateway(data.gateway);

        if (data.user) {
          // Merge any guest cart items to server DB cart
          try {
            const guestRaw = sessionStorage.getItem('talayaban_guest_cart');
            if (guestRaw) {
              const guestItems = JSON.parse(guestRaw) as CartItem[];
              if (Array.isArray(guestItems) && guestItems.length > 0) {
                for (const gi of guestItems) {
                  await apiFetch('/api/cart', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      productId: gi.productId,
                      quantity: gi.quantity,
                      mode: 'add',
                    }),
                  });
                }
                sessionStorage.removeItem('talayaban_guest_cart');
              }
            }
          } catch {
            // ignore
          }
          await syncCartFromServer();
        }
      }
    } catch {
      // ignore
    } finally {
      setAuthLoading(false);
    }
  }, [apiFetch, syncCartFromServer]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void refreshSession();
    });
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setBearerToken(null);
    setUser(null);
    setCart([]);
    try {
      sessionStorage.removeItem('talayaban_guest_cart');
    } catch {
      // ignore
    }
  }, [apiFetch, setBearerToken]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      const t = dictionaries[lang];
      if (user) {
        const res = await apiFetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: product.id, quantity, mode: 'add' }),
        });
        if (res.ok) {
          const data = (await res.json()) as { items: CartItem[] };
          setCart(data.items);
          setCartOpen(true);
          notify(t.packageSection.addedToCart, 'success');
          return;
        }
        notify(t.common.errorGeneric, 'error');
        return;
      }

      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id);
        const next =
          idx >= 0
            ? prev.map((item, i) =>
                i === idx
                  ? { ...item, quantity: Math.min(50, item.quantity + quantity), product }
                  : item
              )
            : [...prev, { productId: product.id, quantity, product }];
        try {
          sessionStorage.setItem('talayaban_guest_cart', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      setCartOpen(true);
      notify(t.packageSection.addedToCart, 'success');
    },
    [apiFetch, lang, notify, user]
  );

  const updateCartQty = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity < 1) return;
      if (user) {
        const res = await apiFetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId, quantity, mode: 'set' }),
        });
        if (res.ok) {
          const data = (await res.json()) as { items: CartItem[] };
          setCart(data.items);
        }
        return;
      }

      setCart((prev) => {
        const next = prev.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        );
        try {
          sessionStorage.setItem('talayaban_guest_cart', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [apiFetch, user]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (user) {
        const res = await apiFetch(
          `/api/cart?productId=${encodeURIComponent(productId)}`,
          { method: 'DELETE' }
        );
        if (res.ok) {
          const data = (await res.json()) as { items: CartItem[] };
          setCart(data.items);
        }
        return;
      }

      setCart((prev) => {
        const next = prev.filter((item) => item.productId !== productId);
        try {
          sessionStorage.setItem('talayaban_guest_cart', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [apiFetch, user]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await apiFetch('/api/cart', { method: 'DELETE' });
    } else {
      try {
        sessionStorage.removeItem('talayaban_guest_cart');
      } catch {
        // ignore
      }
    }
    setCart([]);
  }, [apiFetch, user]);

  const t = useMemo(() => dictionaries[lang], [lang]);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      t,
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      user,
      setUser,
      hasAdmin,
      setHasAdmin,
      authLoading,
      gateway,
      setBearerToken,
      refreshSession,
      logout,
      apiFetch,
      cart,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      notify,
    }),
    [
      lang,
      setLang,
      t,
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      user,
      hasAdmin,
      authLoading,
      gateway,
      setBearerToken,
      refreshSession,
      logout,
      apiFetch,
      cart,
      cartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      notify,
    ]
  );

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider value={value}>
        {children}
        {/* Accessible Toast Region */}
        <div
          aria-live="polite"
          className="fixed bottom-4 end-4 z-50 flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur-md transition-all ${
                toast.kind === 'error'
                  ? 'border-red-300 bg-red-50/95 text-red-900 dark:border-red-800/70 dark:bg-red-950/95 dark:text-red-100'
                  : 'border-slate-200 bg-white/95 text-slate-900 dark:border-violet-800/50 dark:bg-[#131b35]/95 dark:text-slate-100'
              }`}
            >
              {toast.kind === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              )}
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== toast.id))}
                className="p-1 opacity-70 hover:opacity-100"
                aria-label={t.common.close}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProviders');
  return ctx;
}
