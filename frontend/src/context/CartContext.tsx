import React, { createContext, useContext, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import type { Cart } from "../types";

interface CartContextType {
  cart: Cart | undefined;
  isLoading: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  refreshCart: () => void;
  toastMessage: string | null;
  clearToast: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const { data: cart, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: api.getCart,
    retry: 1,
  });

  const addMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) =>
      api.addToCart(productId, quantity),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(["cart"], updatedCart);
      showToast("تمت إضافة المنتج إلى سلة التسوق.");
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, "تعذر إضافة المنتج إلى السلة."));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: number; quantity: number }) =>
      api.updateCartItem(itemId, quantity),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(["cart"], updatedCart);
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, "تعذر تحديث الكمية."));
    },
  });

  const removeMutation = useMutation({
    mutationFn: (itemId: number) => api.removeCartItem(itemId),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(["cart"], updatedCart);
      showToast("تمت إزالة المنتج من السلة.");
    },
  });

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addToCart: async (productId, quantity = 1) => {
          await addMutation.mutateAsync({ productId, quantity });
        },
        updateQuantity: async (itemId, quantity) => {
          await updateMutation.mutateAsync({ itemId, quantity });
        },
        removeItem: async (itemId) => {
          await removeMutation.mutateAsync(itemId);
        },
        refreshCart: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
        toastMessage,
        clearToast: () => setToastMessage(null),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
