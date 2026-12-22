import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsISO8601, IsOptional, IsString, IsUUID, MinLength } from "class-validator";

export class CreateGrantDto {
  @ApiProperty({ example: "9000000004" })
  @IsString()
  @MinLength(10)
  phone!: string;

  @ApiProperty({ enum: ["batch", "course"] })
  @IsIn(["batch", "course"])
  scopeType!: "batch" | "course";

  @ApiProperty()
  @IsUUID()
  scopeId!: string;

  @ApiProperty({ example: "2027-03-04T18:30:00.000Z" })
  @IsISO8601()
  until!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}
