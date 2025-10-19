export type CardData = {
  name: string;
  rarity: string;
  edition: string;
  quantity: number;
  notes: string;
  imageUrl?: string;
  imagePath?: string;
  createdAt?: any;
  updatedAt?: any;
};

export type Card = CardData & {
  id: string;
};
