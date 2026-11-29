import type { Product } from "@/types/product.types";

/**
 * Un producto está en "bajo stock" cuando tiene un stock mínimo cargado (> 0)
 * y su stock actual está entre 1 y ese mínimo.
 * Un mínimo de 0 significa "sin alerta".
 */
export const isLowStock = (product: Pick<Product, "stock" | "minStock">): boolean => {
    const min = product.minStock ?? 0;
    const stock = product.stock ?? 0;
    return min > 0 && stock > 0 && stock <= min;
};
