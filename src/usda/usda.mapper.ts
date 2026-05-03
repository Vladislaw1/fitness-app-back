import { UsdaFood, UsdaMappedProduct } from './usda.types';

const NUTRIENT_IDS = {
  protein: 1003,
  fat: 1004,
  carbs: 1005,
  calories: 1008,
  fiber: 1079,
} as const;

const ALLOWED_DATA_TYPES = ['Foundation', 'SR Legacy', 'Survey (FNDDS)'];

function getNutrientValue(food: UsdaFood, nutrientId: number): number {
  return (
    food.foodNutrients.find((item) => item.nutrientId === nutrientId)?.value ??
    0
  );
}

export function isUsefulUsdaFood(food: UsdaFood): boolean {
  return ALLOWED_DATA_TYPES.includes(food.dataType);
}

export function mapUsdaFoodToProduct(food: UsdaFood): UsdaMappedProduct {
  return {
    usdaFoodId: food.fdcId,
    nameEn: food.description,
    brand: food.brandName ?? food.brandOwner,
    calories: getNutrientValue(food, NUTRIENT_IDS.calories),
    proteins: getNutrientValue(food, NUTRIENT_IDS.protein),
    fats: getNutrientValue(food, NUTRIENT_IDS.fat),
    carbs: getNutrientValue(food, NUTRIENT_IDS.carbs),
    fiber: getNutrientValue(food, NUTRIENT_IDS.fiber),
    source: 'usda',
    dataType: food.dataType,
  };
}

export function getFoodPriority(name: string): number {
  const normalized = name.toLowerCase();

  if (normalized.includes('raw')) return 1;
  if (normalized.includes('fresh')) return 2;
  if (normalized.includes('cooked')) return 3;
  if (normalized.includes('baked')) return 4;

  if (
    normalized.includes('chips') ||
    normalized.includes('pudding') ||
    normalized.includes('nectar') ||
    normalized.includes('split') ||
    normalized.includes('powder') ||
    normalized.includes('dehydrated')
  ) {
    return 100;
  }

  return 10;
}
