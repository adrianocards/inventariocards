export type CardData = {
  name: string;
  rarity: string;
  edition: string;
  quantity: number;
  notes: string;
  imageUrl?: string;
  imagePath?: string;
  createdAt?: number;
  updatedAt?: number;
  userId?: string;
};

export type Card = CardData & {
  id: string;
};
