export type CardCondition = 'bom' | 'médio' | 'ruim';

export type CardData = {
  name: string;
  rarity: string;
  edition: string;
  quantity: number;
  notes: string;
  imageUrl?: string;
  imagePath?: string;
};

export type Card = CardData & {
  id: string;
};
