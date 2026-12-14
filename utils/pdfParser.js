import PDFParser from "pdf2json";

export function extractResumeText(fileBuffer) {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataError", (err) => {
      reject(err);
    });

    pdfParser.on("pdfParser_dataReady", (pdfData) => {
    let resumeText = "";

    pdfData.Pages.forEach((page) => {
        page.Texts.forEach((text) => {
        text.R.forEach((run) => {
            try {
                resumeText += decodeURIComponent(run.T) + " ";
            } catch {
                resumeText += run.T + " ";
            }
        });

        resumeText += "\n";
        });

        resumeText += "\n\n";
    });

    resolve(resumeText);
    });

    pdfParser.parseBuffer(fileBuffer);
  });
}