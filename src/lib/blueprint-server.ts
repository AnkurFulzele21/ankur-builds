import { promises as fs } from "node:fs";
import path from "node:path";
import { BLUEPRINT_PDF_FILENAME } from "@/lib/blueprint";

export async function getBlueprintEmailAttachments(): Promise<
  Array<{ filename: string; content: string }>
> {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "downloads",
      "saas-vibes-micro-saas-blueprint.pdf"
    );
    const buffer = await fs.readFile(filePath);
    return [
      {
        filename: BLUEPRINT_PDF_FILENAME,
        content: buffer.toString("base64"),
      },
    ];
  } catch {
    return [];
  }
}
