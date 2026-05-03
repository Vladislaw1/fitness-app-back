import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class ImportUsdaProductDto {
  @IsNumber()
  usdaFoodId: number;

  @IsString()
  @IsNotEmpty()
  nameUk: string;

  @IsString()
  @IsNotEmpty()
  nameEn: string;

  @IsNumber()
  @Min(0)
  calories: number;

  @IsNumber()
  @Min(0)
  proteins: number;

  @IsNumber()
  @Min(0)
  fats: number;

  @IsNumber()
  @Min(0)
  carbs: number;

  @IsNumber()
  @Min(0)
  fiber: number;
}
