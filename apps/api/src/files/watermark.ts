import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import sharp from "sharp";

export async function watermarkPdf(bytes: Buffer, label: string): Promise<Buffer> {
  const pdf = await PDFDocument.load(bytes);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (const page of pdf.getPages()) {
    const { width, height } = page.getSize();
    for (let y = 36; y < height; y += 72) {
      for (let x = -40; x < width; x += 168) {
        page.drawText(label, {
          x,
          y,
          size: 11,
          font,
          color: rgb(0.11, 0.38, 0.85),
          rotate: degrees(-24),
          opacity: 0.055,
        });
      }
    }
  }
  return Buffer.from(await pdf.save());
}

export async function watermarkImage(bytes: Buffer, label: string): Promise<Buffer> {
  const image = sharp(bytes);
  const meta = await image.metadata();
  const width = meta.width ?? 800;
  const height = meta.height ?? 600;
  const svg = Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <text x="50%" y="50%" text-anchor="middle" fill="rgba(27,96,216,0.18)" font-size="${Math.max(18, Math.round(width / 28))}" font-family="Arial, sans-serif" transform="rotate(-24 ${width / 2} ${height / 2})">${escapeXml(label)}</text>
    </svg>`,
  );
  return image.composite([{ input: svg, gravity: "centre" }]).toBuffer();
}

function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
