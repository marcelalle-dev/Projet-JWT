// Utilitaire pour gérer la persistance des produits

export type Product = {
  sku: string;
  name: string;
  category: string;
  stock: number;
  price: string;
  status: 'En stock' | 'Stock faible' | 'Rupture' | 'Nouveau';
  updatedAt: string;
  createdAt?: string;
  supplier?: string;
  description?: string;
  quantity?: number;
  alertThreshold?: number;
  warehouse?: string;
  location?: string;
  image?: string;
};

const PRODUCTS_KEY = 'pocket_products';
const DEFAULT_SKUS = [
  'PRD-0012',
  'PRD-0084',
  'PRD-0049',
  'PRD-0091',
  'PRD-0104',
];

export const productsUtils = {
  // Générer un SKU unique
  generateSKU: (): string => {
    const allProducts = productsUtils.getAllProducts();
    const maxNum = Math.max(
      ...DEFAULT_SKUS.map((sku) => parseInt(sku.split('-')[1], 10)),
      ...allProducts.map((p) => {
        const match = p.sku.match(/PRD-(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      })
    );
    const newNum = (maxNum + 1).toString().padStart(4, '0');
    return `PRD-${newNum}`;
  },

  // Déterminer le statut basé sur le stock
  determineStatus: (stock: number, alertThreshold: number = 20): Product['status'] => {
    if (stock === 0) return 'Rupture';
    if (stock < alertThreshold) return 'Stock faible';
    return 'En stock';
  },

  // Obtenir tous les produits
  getAllProducts: (): Product[] => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(PRODUCTS_KEY);
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  },

  // Notifier les vues que la liste a changé
  emitUpdate: () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('pocket-products-updated'));
    }
  },

  // Ajouter un nouveau produit
  addProduct: (productData: Omit<Product, 'sku' | 'status' | 'updatedAt'>): Product => {
    const products = productsUtils.getAllProducts();
    
    const product: Product = {
      ...productData,
      sku: productsUtils.generateSKU(),
      status: productsUtils.determineStatus(productData.stock, productData.alertThreshold),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    products.push(product);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
      productsUtils.emitUpdate();
    }

    return product;
  },

  // Obtenir un produit par SKU
  getProductBySKU: (sku: string): Product | null => {
    const products = productsUtils.getAllProducts();
    return products.find((p) => p.sku === sku) || null;
  },

  // Modtifier un produit
  updateProduct: (sku: string, updates: Partial<Omit<Product, 'sku'>>): Product | null => {
    const products = productsUtils.getAllProducts();
    const index = products.findIndex((p) => p.sku === sku);

    if (index === -1) return null;

    const updated: Product = {
      ...products[index],
      ...updates,
      sku: products[index].sku,
      createdAt: products[index].createdAt,
      updatedAt: new Date().toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    products[index] = updated;

    if (typeof window !== 'undefined') {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
      productsUtils.emitUpdate();
    }

    return updated;
  },

  // Supprimer un produit
  deleteProduct: (sku: string): boolean => {
    const products = productsUtils.getAllProducts();
    const filtered = products.filter((p) => p.sku !== sku);

    if (filtered.length === products.length) return false;

    if (typeof window !== 'undefined') {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(filtered));
      productsUtils.emitUpdate();
    }

    return true;
  },
};
