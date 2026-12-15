'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import {
  INITIAL_CART,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_USER,
  INITIAL_WISHLIST,
} from '@/lib/catalog';
import type {
  CartItem,
  CustomerProfile,
  FragranceProduct,
  OrderRecord,
  ProductReview,
  WishlistItem,
} from '@/lib/types';
import { fetchCatalogueFromSupabase } from '@/lib/catalog-supabase';
import { saveProductToSupabase } from '@/lib/catalog-admin';

interface StoreContextValue {
  products: FragranceProduct[];
  cart: CartItem[];
  wishlist: WishlistItem[];
  orders: OrderRecord[];
  user: CustomerProfile;
  hydrated: boolean;
  totalCartCount: number;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string, variantId?: string) => void;
  removeFromWishlist: (productId: string) => void;
  addToCart: (productId: string, variantId?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, variantId: string, delta: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  placeOrder: (details: {
    customerName: string;
    customerEmail: string;
    shippingAddress: string;
  }) => OrderRecord | null;
  updateOrderStatus: (orderId: string, status: OrderRecord['status']) => void;
  upsertProduct: (product: FragranceProduct) => Promise<FragranceProduct>;
  deleteProduct: (productId: string) => void;
  addProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;
  signOut: () => void;
  updateProfile: (patch: Partial<CustomerProfile>) => void;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = 'perfumepaglu_store_v1';

function reconcileSelections<T extends { productId: string; variantId: string }>(
  selections: T[],
  previousProducts: FragranceProduct[],
  nextProducts: FragranceProduct[]
): T[] {
  const previousById = new Map(previousProducts.map((product) => [product.id, product]));
  const nextBySlug = new Map(nextProducts.map((product) => [product.slug, product]));

  return selections.flatMap((selection) => {
    const previousProduct = previousById.get(selection.productId);
    const fallbackProduct = INITIAL_PRODUCTS.find(
      (product) => product.id === selection.productId
    );
    const productSlug =
      previousProduct?.slug ?? fallbackProduct?.slug ?? selection.productId;
    const nextProduct = nextBySlug.get(productSlug);
    const previousVariant = (previousProduct ?? fallbackProduct)?.variants.find(
      (variant) => variant.id === selection.variantId
    );
    const nextVariant = nextProduct?.variants.find(
      (variant) => variant.sku === previousVariant?.sku
    );

    if (!nextProduct || !nextVariant) return [];
    return [{
      ...selection,
      productId: nextProduct.id,
      variantId: nextVariant.id,
    }];
  });
}

interface PersistedPayload {
  products: FragranceProduct[];
  cart: CartItem[];
  wishlist: WishlistItem[];
  orders: OrderRecord[];
  user: CustomerProfile;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<FragranceProduct[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);
  const [wishlist, setWishlist] = useState<WishlistItem[]>(INITIAL_WISHLIST);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [user, setUser] = useState<CustomerProfile>({
    ...INITIAL_USER,
    isSignedIn: false,
  });
  const [hydrated, setHydrated] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const catalogueSyncStarted = useRef(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedPayload>;
          if (Array.isArray(parsed.products) && parsed.products.length > 0) {
            setProducts(parsed.products);
          }
          if (Array.isArray(parsed.cart)) {
            setCart(parsed.cart);
          }
          if (Array.isArray(parsed.wishlist)) {
            setWishlist(parsed.wishlist);
          }
          if (Array.isArray(parsed.orders)) {
            setOrders(parsed.orders);
          }
          if (parsed.user) {
            setUser({ ...parsed.user, isSignedIn: false });
          }
        }
      } catch {
        // Ignore malformed localStorage state
      } finally {
        if (!cancelled) {
          setHydrated(true);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const authUser = session?.user;
      setUser((previous) => ({
        ...previous,
        name:
          authUser?.user_metadata?.full_name ||
          authUser?.email?.split('@')[0] ||
          previous.name,
        email: authUser?.email || '',
        isSignedIn: Boolean(authUser),
      }));
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (
      !hydrated ||
      !isSupabaseConfigured() ||
      catalogueSyncStarted.current
    ) return;
    catalogueSyncStarted.current = true;
    let cancelled = false;

    void fetchCatalogueFromSupabase()
      .then((catalogue) => {
        if (cancelled || !catalogue) return;
        setCart((current) => reconcileSelections(current, products, catalogue));
        setWishlist((current) =>
          reconcileSelections(current, products, catalogue)
        );
        setProducts(catalogue);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error('Unable to load the Supabase catalogue.', error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, products]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedPayload = {
        products,
        cart,
        wishlist,
        orders,
        user,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [products, cart, wishlist, orders, user, hydrated]);

  const showToast = (message: string) => {
    setToastMsg(message);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const isInWishlist = (productId: string) =>
    wishlist.some((entry) => entry.productId === productId);

  const toggleWishlist = (productId: string, variantId?: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const exists = wishlist.some((w) => w.productId === productId);
    if (exists) {
      setWishlist((prev) => prev.filter((w) => w.productId !== productId));
      showToast(`Removed ${product.name} from wishlist`);
    } else {
      const fallbackVariant = variantId || product.variants[0]?.id || '';
      setWishlist((prev) => [...prev, { productId, variantId: fallbackVariant }]);
      showToast(`Saved ${product.name} to wishlist`);
    }
  };

  const removeFromWishlist = (productId: string) => {
    setWishlist((prev) => prev.filter((w) => w.productId !== productId));
  };

  const addToCart = (productId: string, variantId?: string, quantity = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const chosenVariant =
      product.variants.find((v) => v.id === variantId) || product.variants[0];
    if (!chosenVariant) return;

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === productId && item.variantId === chosenVariant.id
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === productId && item.variantId === chosenVariant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId, variantId: chosenVariant.id, quantity }];
    });
    showToast(`Added ${product.name} (${chosenVariant.label}) to bag`);
  };

  const updateCartQuantity = (productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      )
    );
  };

  const clearCart = () => setCart([]);

  const placeOrder = ({
    customerName,
    customerEmail,
    shippingAddress,
  }: {
    customerName: string;
    customerEmail: string;
    shippingAddress: string;
  }): OrderRecord | null => {
    if (cart.length === 0) return null;

    const lineItems = cart
      .map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        const variant = prod?.variants.find((v) => v.id === item.variantId);
        if (!prod || !variant) return null;
        return {
          productId: prod.id,
          productName: prod.name,
          variantLabel: variant.label,
          quantity: item.quantity,
          unitPrice: variant.price,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (lineItems.length === 0) return null;

    const total = lineItems.reduce((sum, li) => sum + li.unitPrice * li.quantity, 0);
    const nextNum = 2052 + orders.length;
    const newOrder: OrderRecord = {
      id: `#PG-${nextNum}`,
      date: 'Dec 15, 2026',
      customerName,
      customerEmail,
      shippingAddress,
      itemsSummary: lineItems
        .map((li) => `${li.productName} (${li.variantLabel}${li.quantity > 1 ? ` ×${li.quantity}` : ''})`)
        .join(', '),
      items: lineItems,
      status: 'Processing',
      total,
    };

    // Decrement variant stock safely
    setProducts((prevProducts) =>
      prevProducts.map((prod) => ({
        ...prod,
        variants: prod.variants.map((variant) => {
          const ordered = cart.find(
            (c) => c.productId === prod.id && c.variantId === variant.id
          );
          if (!ordered) return variant;
          return {
            ...variant,
            stock: Math.max(0, variant.stock - ordered.quantity),
          };
        }),
      }))
    );

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    showToast(`Order ${newOrder.id} placed`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderRecord['status']) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
    showToast(`Order ${orderId} marked ${status}`);
  };

  const upsertProduct = async (product: FragranceProduct) => {
    const savedProduct = await saveProductToSupabase(product);
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === savedProduct.id || p.slug === savedProduct.slug);
      if (exists) {
        return prev.map((p) =>
          p.id === savedProduct.id || p.slug === savedProduct.slug
            ? savedProduct
            : p
        );
      }
      return [savedProduct, ...prev];
    });
    showToast(`Saved ${savedProduct.name}`);
    return savedProduct;
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Fragrance removed from catalogue');
  };

  const addProductReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date'>
  ) => {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: 'Dec 2026',
    };
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, reviews: [newReview, ...p.reviews] } : p
      )
    );
    showToast('Review published');
  };

  const signOut = () => {
    if (!isSupabaseConfigured()) {
      setUser((previous) => ({ ...previous, isSignedIn: false }));
      return;
    }

    void createClient()
      .auth.signOut()
      .then(({ error }) => {
        if (error) {
          showToast(error.message);
          return;
        }
        showToast('Signed out');
      })
      .catch(() => showToast('Unable to sign out. Please try again.'));
  };

  const updateProfile = (patch: Partial<CustomerProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
    showToast('Profile updated');
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        wishlist,
        orders,
        user,
        hydrated,
        totalCartCount,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        upsertProduct,
        deleteProduct,
        addProductReview,
        signOut,
        updateProfile,
        showToast,
      }}
    >
      {children}

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 bg-dark-section text-on-dark-section border border-outline/30 px-4 py-3 rounded-xs shadow-lg flex items-center gap-2.5"
          >
            <Check className="w-4 h-4 text-accent shrink-0" />
            <span className="font-body text-body-sm">{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
