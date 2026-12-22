import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsISO8601, IsOptional, IsString, IsUUID, Min, MinLength } from "class-validator";

export class CreateInstalmentDto {
  @ApiProperty({ example: "9000000004" })
  @IsString()
  @MinLength(10)
  phone!: string;

  @ApiProperty()
  @IsUUID("all")
  batchId!: string;

  @ApiProperty({ example: 1000 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  amount!: number;

  @ApiProperty({ example: "2027-01-05" })
  @IsISO8601()
  dueDate!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalFee?: number;
}

export class PayInstalmentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID("all")
  instalmentId?: string;
}
