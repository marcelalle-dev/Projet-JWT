// Initialiser un compte de test pour les démonstrations
import { usersUtils } from './users';

export const initializeProducts = () => {
  if (typeof window !== 'undefined') {
    // Vérifier s'il y a déjà des produits
    const PRODUCTS_KEY = 'pocket_products';
    const existing = localStorage.getItem(PRODUCTS_KEY);
    
    if (!existing || JSON.parse(existing).length === 0) {
      // Créer les produits de démonstration
      const demoProducts = [
        {
          sku: 'PRD-0012',
          name: 'Module Solaire G-150',
          category: 'Énergie',
          stock: 124,
          price: '249,00 €',
          status: 'En stock' as const,
          createdAt: '2026-05-12T08:42:00.000Z',
          updatedAt: 'Aujourd\'hui 08:42',
          supplier: 'SolarTech Inc',
          description: 'Module solaire haute performance',
          quantity: 124,
          alertThreshold: 20,
          warehouse: 'Entrepôt Central - Paris',
          location: 'A-01-01',
        },
        {
          sku: 'PRD-0084',
          name: 'Câblage Haute Tension 5m',
          category: 'Électrique',
          stock: 0,
          price: '39,90 €',
          status: 'Rupture' as const,
          createdAt: '2026-05-03T07:15:00.000Z',
          updatedAt: 'Aujourd\'hui 07:15',
          supplier: 'ElectroSupply',
          description: 'Câble professionnel haute tension',
          quantity: 0,
          alertThreshold: 15,
          warehouse: 'Entrepôt Central - Paris',
          location: 'B-05-03',
        },
        {
          sku: 'PRD-0049',
          name: 'Palette Industrielle A2',
          category: 'Logistique',
          stock: 18,
          price: '18,50 €',
          status: 'Stock faible' as const,
          createdAt: '2026-05-20T18:10:00.000Z',
          updatedAt: 'Hier 18:10',
          supplier: 'LogisticsPro',
          description: 'Palette standard pour manutention',
          quantity: 18,
          alertThreshold: 20,
          warehouse: 'Entrepôt Nord - Lille',
          location: 'C-02-05',
        },
        {
          sku: 'PRD-0091',
          name: 'Capteur de Température Smart',
          category: 'IoT',
          stock: 76,
          price: '89,00 €',
          status: 'En stock' as const,
          createdAt: '2026-05-23T12:00:00.000Z',
          updatedAt: 'Hier 12:00',
          supplier: 'IoTDynamics',
          description: 'Capteur intelligent connecté',
          quantity: 76,
          alertThreshold: 10,
          warehouse: 'Entrepôt Sud - Lyon',
          location: 'D-03-02',
        },
        {
          sku: 'PRD-0104',
          name: 'Batterie Lithium 24V',
          category: 'Énergie',
          stock: 42,
          price: '149,00 €',
          status: 'En stock' as const,
          createdAt: '2026-05-23T10:00:00.000Z',
          updatedAt: '23 Mai 2026',
          supplier: 'BatteryTech',
          description: 'Batterie lithium haute capacité',
          quantity: 42,
          alertThreshold: 15,
          warehouse: 'Entrepôt Central - Paris',
          location: 'A-04-01',
        },
      ];
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(demoProducts));
    }
  }
};

export const initializeTestAccount = () => {
  if (typeof window !== 'undefined') {
    // Vérifier si un utilisateur existe déjà
    const existingUser = usersUtils.findUserByEmail('jean.dupont@example.com');
    
    if (!existingUser) {
      // Créer un compte de test
      usersUtils.createUser(
        'Jean Dupont',
        'jean.dupont@example.com',
        'password123'
      );
    }
  }
};
