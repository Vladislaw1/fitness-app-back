export type UsdaFoodNutrient = {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
};

export type UsdaFood = {
  fdcId: number;
  description: string;
  dataType: string;
  brandName?: string;
  brandOwner?: string;
  foodCategory?: string;
  foodNutrients: UsdaFoodNutrient[];
};

export type UsdaMappedProduct = {
  usdaFoodId: number;
  nameEn: string;
  brand?: string;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  fiber: number;
  source: 'usda';
  dataType: string;
};
