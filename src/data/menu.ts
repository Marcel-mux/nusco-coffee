export type MenuCategory = 'Coffee' | 'Non Coffee' | 'Tea' | 'Snacks' | 'Add On';

export interface MenuItem {
  name: string;
  category: MenuCategory;
  hot?: number;
  ice?: number;
  price?: number;
  isNew?: boolean;
  note?: string;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  'Coffee',
  'Non Coffee',
  'Tea',
  'Snacks',
  'Add On',
];

export const MENU_ITEMS: MenuItem[] = [
  // Coffee
  { name: 'Aren Latte', category: 'Coffee', hot: 20, ice: 23 },
  { name: 'Nusantara Latte', category: 'Coffee', hot: 20, ice: 23 },
  { name: 'Nusco Citrus', category: 'Coffee', hot: 20, ice: 23, isNew: true },
  { name: 'Berrycano', category: 'Coffee', hot: 20, ice: 23, isNew: true },
  { name: 'Americano', category: 'Coffee', hot: 20, ice: 23 },
  { name: 'Cafe Latte', category: 'Coffee', hot: 20, ice: 23 },
  { name: 'Cappuccino', category: 'Coffee', hot: 20, ice: 23 },
  { name: 'Mont Blanc', category: 'Coffee', ice: 28, isNew: true },
  { name: 'Caramel Latte', category: 'Coffee', ice: 23 },
  { name: 'Hazelnut Latte', category: 'Coffee', ice: 23 },
  { name: 'Avocado Latte', category: 'Coffee', ice: 23 },

  // Non Coffee
  { name: 'Matcha Latte', category: 'Non Coffee', ice: 23 },
  { name: 'Taro Latte', category: 'Non Coffee', ice: 23 },
  { name: 'Chocolate', category: 'Non Coffee', ice: 23 },
  { name: 'Lychee Yakult', category: 'Non Coffee', ice: 23 },
  { name: 'Lemon Sparks', category: 'Non Coffee', ice: 23 },
  { name: 'Soda Gembira', category: 'Non Coffee', ice: 23 },
  { name: 'Nutrisari', category: 'Non Coffee', ice: 7 },

  // Tea
  { name: 'Regular Tea', category: 'Tea', hot: 17, ice: 18 },
  { name: 'Lemon Tea', category: 'Tea', ice: 18 },
  { name: 'Peach Tea', category: 'Tea', ice: 18 },
  { name: 'Lychee Tea', category: 'Tea', ice: 23 },
  { name: 'Thai Tea', category: 'Tea', ice: 23 },
  { name: 'Milk Tea', category: 'Tea', ice: 23 },

  // Snacks
  { name: 'Mix Platter', category: 'Snacks', price: 35 },
  { name: 'Indomie', category: 'Snacks', price: 18 },
  { name: 'Indomie Jumbo', category: 'Snacks', price: 23 },
  { name: 'Gyoza', category: 'Snacks', price: 20 },
  { name: 'French Fries', category: 'Snacks', price: 20 },

  // Add On
  { name: 'Oatside Milk', category: 'Add On', price: 6 },
  { name: 'Egg', category: 'Add On', price: 5 },
  { name: 'Extra Shot', category: 'Add On', price: 6 },
];
