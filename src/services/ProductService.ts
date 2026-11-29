
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";


export const productApi = {
    getById: async (id: string) => {
        const response = await fetch(`${BASE_URL}/products/${id}`, { credentials: "include" });
        if (!response.ok) throw new Error("Error al obtener producto");
        return response.json();
    },

    update: async (id: string, data: any) => {
        const response = await fetch(`${BASE_URL}/products/${id}`, {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.message || "Error al actualizar el producto");
        }

        return response.json();
    },

    create: async (data: any) => {
        const response = await fetch(`${BASE_URL}/products`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.message || "Error al crear el producto");
        }

        return response.json();
    },

    getAllCategories: async () => {
        const response = await fetch(`${BASE_URL}/categories`);
        if (!response.ok) throw new Error("Error al traer categorías");
        return response.json();
    },

    getAllProviders: async () => {
        const response = await fetch(`${BASE_URL}/providers`, {
            credentials: "include",
        });
        if (!response.ok) throw new Error("Error al traer proveedores");
        return response.json();
    },

    getAllBrands: async () => {
        const response = await fetch(`${BASE_URL}/brands`);
        if (!response.ok) throw new Error("Error al traer marcas");
        return response.json();
    },

    getAllSubcategories: async () => {
        const response = await fetch(`${BASE_URL}/subcategories`);
        if (!response.ok) throw new Error("Error al traer las subcategorias");
        return response.json();
    },

    getAllProducts: async () => {
        const response = await fetch(`${BASE_URL}/products`, { credentials: "include" });
        if (!response.ok) throw new Error("Error al traer los productos");
        return response.json();
    },
};
