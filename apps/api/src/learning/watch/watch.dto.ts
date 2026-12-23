import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsInt, Min, ValidateNested } from "class-validator";

export class WatchSpanDto {
  @ApiProperty({ description: "Seconds from the start of the video." })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  start!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  end!: number;
}

/**
 * Handbook 6.3 — the player posts its watched ranges every ~10 s. The ranges are
 * `[start, end]` in seconds; overlaps are merged server-side, so a resend or a
 * catch-up batch never double-counts. The video itself comes from the URL.
 */
export class ReportWatchDto {
  @ApiProperty({ type: [WatchSpanDto], description: "Watched ranges, in seconds." })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => WatchSpanDto)
  intervals!: WatchSpanDto[];
}
