import { IsString, IsOptional, MinLength } from 'class-validator';

export class UpdateDiaryDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  @MinLength(10)
  description?: string;
}