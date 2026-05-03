import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { UsdaFood, UsdaMappedProduct } from './usda.types';
import { getFoodPriority, isUsefulUsdaFood, mapUsdaFoodToProduct, } from './usda.mapper';

@Injectable()
export class UsdaService {
  private readonly baseUrl = 'https://api.nal.usda.gov/fdc/v1';

  async searchFood(query: string): Promise<UsdaMappedProduct[]> {
    const res = await axios.get<{ foods: UsdaFood[] }>(
      `${this.baseUrl}/foods/search`,
      {
        params: {
          api_key: process.env.USDA_API_KEY,
          query,
          pageSize: 10,
        },
      },
    );

    return res.data.foods
      .filter(isUsefulUsdaFood)
      .map(mapUsdaFoodToProduct)
      .filter((food) => food.calories > 0)
      .sort((a, b) => getFoodPriority(a.nameEn) - getFoodPriority(b.nameEn));
  }
}
