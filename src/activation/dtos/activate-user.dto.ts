import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class ActivateUserDto {
  @IsString()
  @IsNotEmpty()
  token: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.normalize('NFKC') : value,
  )
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password: string;
}
