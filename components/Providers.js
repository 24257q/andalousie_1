'use client';
import { isOut } from '@/lib/stockView';
import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { T } from '@/lib/i18n';
import { sizesOf } from '@/lib/product';

const LangCtx = createContext(null);
const CartCtx = createContext(null);
const UiCtx = createContext(null);

export const collectionUrl = (c, f) => `/collections/${!c || c === 'new' ? 'all' : c}${f ? `?family=${f}` : ''}`;

export function Providers({ lang, categories = [], children }) {
  const router = useRouter();
  const setLang = (l) => {
    document.cookie = `lang=${l}; path=/; max-age=31536000`;
    router.refresh();
  };

  // ---------- السلة (كل سطر = منتج + حجم) ----------
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cart_v3') || '[]');
      if (Array.isArray(saved)) setItems(saved);
    } catch {}
  }, []);
  const save = (next) => {
    setItems(next);
    try { localStorage.setItem('cart_v3', JSON.stringify(next)); } catch {}
  };
  const cart = {
    items,
    open,
    setOpen,
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.price * i.qty, 0),
    // size: الحجم المختار {s, p}؛ إذا لم يُحدد يُؤخذ أول حجم
    add: (p, qty = 1, size) => {
      if (isOut(p)) return;
      const v = size || sizesOf(p)[0];
      const key = `${p.id}|${v.s}`;
      const found = items.find((i) => i.key === key);
      const item = { key, id: p.id, code: p.code, name: p.name, brand: p.brand, size: v.s, price: v.p, category: p.category, image: p.image };
      save(found ? items.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i)) : [...items, { ...item, qty }]);
      setOpen(true);
    },
    setQty: (key, qty) => save(qty <= 0 ? items.filter((i) => i.key !== key) : items.map((i) => (i.key === key ? { ...i, qty } : i))),
    clear: () => save([]),
  };

  // ---------- حالة الواجهة ----------
  const [cat, setCat] = useState('new');
  const [family, setFamily] = useState(null);
  const [quick, setQuick] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // في الصفحة الرئيسية: يغيّر التبويب وينزل إلى المنتجات. في الصفحات الأخرى: يفتح صفحة الفئة.
  const goTo = (c, f = null) => {
    setMenuOpen(false);
    setSearchOpen(false);
    const el = document.getElementById('products');
    if (!el) return router.push(collectionUrl(c, f));
    setCat(c);
    setFamily(f);
    el.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    document.body.style.overflow = open || quick || searchOpen || menuOpen ? 'hidden' : '';
  }, [open, quick, searchOpen, menuOpen]);

  return (
    <LangCtx.Provider value={{ lang, setLang, t: (k) => T[lang][k] ?? k }}>
      <CartCtx.Provider value={cart}>
        <UiCtx.Provider value={{ cats: categories, cat, setCat, family, setFamily, goTo, quick, setQuick, searchOpen, setSearchOpen, menuOpen, setMenuOpen }}>
          {children}
        </UiCtx.Provider>
      </CartCtx.Provider>
    </LangCtx.Provider>
  );
}

export const useLang = () => useContext(LangCtx);
export const useCart = () => useContext(CartCtx);
export const useUi = () => useContext(UiCtx);
