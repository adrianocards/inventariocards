export type CardCondition = 'bom' | 'médio' | 'ruim';

export type CardData = {
  name: string;
  type: string;
  edition: string;
  collection: string;
  condition: CardCondition;
  year: number;
  marketValue: number;
  notes: string;
  imageUrl?: string;
  imagePath?: string;
};

export type Card = CardData & {
  id: string;
};
