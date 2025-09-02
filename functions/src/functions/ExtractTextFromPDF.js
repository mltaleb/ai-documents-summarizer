const { app } = require("@azure/functions")
const pdf = require("pdf-parse")

app.http("ExtractTextFromPdf", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log("PDF text extraction request received.")

    if (request.method === "GET") {
      console.log("GET METHOD")

      return {
        status: 200,
        headers: { "Content-Type": "application/json" },
        body: {
          message:
            "Send a POST request with a PDF file in the body to extract text.",
        },
      }
    }

    try {
      console.log(request.text)

      const bodyBuffer = Buffer.from(await request.arrayBuffer())
      if (!bodyBuffer || bodyBuffer.length === 0) {
        return {
          status: 400,
          body: "Please pass the raw PDF file content in the request body.",
        }
      }

      const data = await pdf(bodyBuffer)
      console.log(data.text)

      return {
        status: 200,
        headers: { "Content-Type": "application/text" },
        body: data.text,
      }
    } catch (error) {
      context.log.error("Error during PDF processing:", error)
      return {
        status: 500,
        body: "Error processing PDF file: " + error.message,
      }
    }
  },
})
