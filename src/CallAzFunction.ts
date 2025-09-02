export async function extractText(file: File) {
  const functionUrl = "http://localhost:7071/api/ExtractTextFromPdf"

  // 1. Ensure only PDF files are processed
  if (file.type !== "application/pdf") {
    console.error("Attempted to process a non-PDF file:", file.name, file.type)
    throw new Error("Only PDF files can be processed.")
  }

  // 2. Call the Azure Function with the PDF file
  const response = await fetch(functionUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/pdf",
    },
    body: file,
  })

  console.log("response", response)

  // 3. Handle errors
  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`extraction failed: ${response.status} - ${errorText}`)
  }

  // 4. Return extracted text
  const result = await response.text()
  console.log(result)
  return result || ""
}
