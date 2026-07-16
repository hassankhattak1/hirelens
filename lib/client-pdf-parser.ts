export async function extractTextFromPdf(file: File): Promise<string> {
  try {
    // Dynamically import pdfjs-dist to avoid loading browser-globals on the server during SSR/Build page collection
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js";

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ");
      fullText += pageText + "\n";
    }

    if (!fullText.trim()) {
      throw new Error("Could not read text from this PDF. Please ensure it's a text-based PDF, not a scanned image.");
    }

    return fullText;
  } catch (error: any) {
    throw new Error(error?.message || "Failed to extract text from the PDF file.");
  }
}
