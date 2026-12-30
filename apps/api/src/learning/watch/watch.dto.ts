import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsInt, IsOptional, Min, ValidateNested } from "class-validator";

export class WatchSpanDto {
  @ApiProperty({ description: "Seconds from the start of the video.", required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  start?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  end?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  startS?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  endS?: number;
}

/**
 * Handbook 6.3 — the player posts its watched ranges every ~10 s. Accepts
 * `intervals` or the older `ranges` alias, with `{start,end}` or `{startS,endS}`.
 */
export class ReportWatchDto {
  @ApiProperty({ type: [WatchSpanDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WatchSpanDto)
  intervals?: WatchSpanDto[];

  @ApiPropertyOptional({ type: [WatchSpanDto], description: "Alias of intervals." })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WatchSpanDto)
  ranges?: WatchSpanDto[];
}
