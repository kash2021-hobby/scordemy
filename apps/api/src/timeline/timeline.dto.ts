import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  MinLength,
  ValidateIf,
} from "class-validator";

export class AddTimelineItemDto {
  @ApiProperty({ enum: ["video", "pdf", "session", "mock"] })
  @IsIn(["video", "pdf", "session", "mock"])
  type!: "video" | "pdf" | "session" | "mock";

  @ApiProperty()
  @IsString()
  @MinLength(1)
  title!: string;

  @ApiPropertyOptional({ description: "YouTube id or URL. Required for a video." })
  @IsOptional()
  @IsString()
  youtube?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @ApiPropertyOptional({ description: 'One chapter per line: "7:35 Friction"' })
  @IsOptional()
  @IsString()
  chapters?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  fileId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601()
  opensAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601()
  startsAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601()
  releaseAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  visible?: boolean;
}

export class ReorderTimelineDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID("all", { each: true })
  itemIds!: string[];
}

export class PatchTimelineItemDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsISO8601()
  releaseAt?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  freePreview?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyStudents?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  unlockGate?: boolean;

  @ApiPropertyOptional({ description: "Null means submitting the mock is enough." })
  @IsOptional()
  @Transform(({ value }) => (value === "" || value === undefined ? undefined : value === null ? null : Number(value)))
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsInt()
  @Min(0)
  @Max(100)
  passMark?: number | null;
}
