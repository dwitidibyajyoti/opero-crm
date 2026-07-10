import {
  IsString,
  IsNotEmpty,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  MaxLength,
  IsIn,
} from 'class-validator';
import { Transform } from 'class-transformer';

const VALID_CURRENCIES = [
  'INR', 'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF',
  'CNY', 'SGD', 'AED', 'SAR', 'BRL', 'ZAR', 'KRW', 'MXN', 'SEK', 'NZD',
];

export class OnboardingDto {
  @IsString()
  @IsNotEmpty({ message: 'Referral source is required' })
  @MaxLength(100)
  referralSource: string;

  @IsString()
  @IsNotEmpty({ message: 'Currency is required' })
  @IsIn(VALID_CURRENCIES, { message: 'Invalid currency code' })
  currency: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'At least one deal stage is required' })
  @ArrayMaxSize(20, { message: 'Maximum 20 deal stages allowed' })
  @IsString({ each: true })
  @MaxLength(50, { each: true, message: 'Stage name must not exceed 50 characters' })
  @Transform(({ value }) => value?.map((s: string) => s?.trim()).filter(Boolean))
  dealStages: string[];
}
