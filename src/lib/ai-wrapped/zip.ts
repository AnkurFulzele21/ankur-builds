/**
 * Zero-dependency browser ZIP & JSON extractor for ChatGPT, Claude, and Gemini Takeout exports.
 * Runs 100% locally in the browser using ArrayBuffer + native DecompressionStream("deflate-raw").
 */

interface ZipEntry {
  filename: string;
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  localHeaderOffset: number;
}

const EOCD_SIGNATURE = 0x06054b50;
const CD_SIGNATURE = 0x02014b50;
const LFH_SIGNATURE = 0x04034b50;

function findEocdOffset(view: DataView): number {
  const minOffset = Math.max(0, view.byteLength - 65557);
  for (let offset = view.byteLength - 22; offset >= minOffset; offset--) {
    if (view.getUint32(offset, true) === EOCD_SIGNATURE) {
      return offset;
    }
  }
  return -1;
}

function parseCentralDirectory(buffer: ArrayBuffer): ZipEntry[] {
  const view = new DataView(buffer);
  const eocdOffset = findEocdOffset(view);
  if (eocdOffset === -1) {
    throw new Error("This file is not a valid ZIP archive.");
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder("utf-8");
  const entries: ZipEntry[] = [];

  let ptr = cdOffset;
  for (let i = 0; i < totalEntries && ptr + 46 <= view.byteLength; i++) {
    if (view.getUint32(ptr, true) !== CD_SIGNATURE) break;
    const compressionMethod = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const uncompressedSize = view.getUint32(ptr + 24, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);

    const filename = decoder.decode(new Uint8Array(buffer, ptr + 46, nameLen));
    entries.push({
      filename,
      compressionMethod,
      compressedSize,
      uncompressedSize,
      localHeaderOffset,
    });

    ptr += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

async function readZipEntryText(buffer: ArrayBuffer, entry: ZipEntry): Promise<string> {
  const view = new DataView(buffer);
  const offset = entry.localHeaderOffset;
  if (view.getUint32(offset, true) !== LFH_SIGNATURE) {
    throw new Error(`Corrupted ZIP header for ${entry.filename}.`);
  }

  const nameLen = view.getUint16(offset + 26, true);
  const extraLen = view.getUint16(offset + 28, true);
  const dataStart = offset + 30 + nameLen + extraLen;
  const compressedSlice = new Uint8Array(buffer, dataStart, entry.compressedSize);

  if (entry.compressionMethod === 0) {
    return new TextDecoder("utf-8").decode(compressedSlice);
  }

  if (entry.compressionMethod === 8) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error(
        "Your browser does not support native ZIP decompression. Please unzip the file first and upload conversations.json."
      );
    }
    const stream = new Blob([compressedSlice])
      .stream()
      .pipeThrough(new DecompressionStream("deflate-raw" as CompressionFormat));
    return await new Response(stream).text();
  }

  throw new Error(
    `Unsupported ZIP compression method (${entry.compressionMethod}). Please unzip and upload conversations.json directly.`
  );
}

export async function extractJsonFromUpload(file: File): Promise<unknown> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith(".json")) {
    const rawText = await file.text();
    try {
      return JSON.parse(rawText);
    } catch {
      throw new Error("Could not parse this JSON file. Make sure it is a valid export.");
    }
  }

  if (lower.endsWith(".zip")) {
    const buffer = await file.arrayBuffer();
    const entries = parseCentralDirectory(buffer);
    const jsonEntries = entries.filter(
      (e) => e.filename.toLowerCase().endsWith(".json") && !e.filename.startsWith("__MACOSX/")
    );

    if (jsonEntries.length === 0) {
      throw new Error(
        "No .json file was found inside this ZIP archive. Look for conversations.json in your AI export."
      );
    }

    // Prefer conversations.json (ChatGPT / Claude), then MyActivity/Gemini JSON, else largest JSON
    const prioritized =
      jsonEntries.find((e) => e.filename.toLowerCase().endsWith("conversations.json")) ||
      jsonEntries.find((e) => e.filename.toLowerCase().includes("gemini")) ||
      jsonEntries.sort((a, b) => b.uncompressedSize - a.uncompressedSize)[0];

    const text = await readZipEntryText(buffer, prioritized);
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Found ${prioritized.filename} inside ZIP, but could not parse it as JSON.`);
    }
  }

  throw new Error("Please upload a .json or .zip file from ChatGPT, Claude, or Gemini.");
}
