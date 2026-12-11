import mammoth from "mammoth";

async function extractPdfText(buffer: Buffer): Promise<string> {
  const { pdf } = await import("pdf-parse");
  const result = await pdf(buffer);
  return result.text;
}

export async function extractTextFromFile(
  buffer: Buffer,
  mimeType: string,
): Promise<string> {
  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "application/msword"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (mimeType === "application/pdf" || mimeType === "application/octet-stream") {
    return extractPdfText(buffer);
  }

  throw new Error("Unsupported file type. Please upload PDF or DOCX.");
}
