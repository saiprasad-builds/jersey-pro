import { create } from "zustand";

export const useCartStore = create((set) => ({
  cart: [],

  addToCart: (order) =>
    set((s) => ({ cart: [...s.cart, order] })),

  clearCart: () => set({ cart: [] }),

  removeItem: (id) =>
    set((s) => ({ cart: s.cart.filter((o) => o.id !== id) })),
}));
