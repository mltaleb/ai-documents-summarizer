import React, { useState, useCallback, useRef } from "react"
import {
  makeStyles,
  shorthands,
  tokens,
  Button,
  Spinner,
  Card,
  CardHeader,
  CardPreview,
  Body1,
  Subtitle1,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Link,
  mergeClasses,
} from "@fluentui/react-components"
import {
  ArrowUpload24Regular,
  DocumentPdf24Regular,
  Document24Regular,
  CheckmarkCircle24Filled,
  Dismiss24Regular,
  ErrorCircle24Filled,
} from "@fluentui/react-icons"
import { extractText } from "./CallAzFunction"

// Define the component's state machine
type Status = "idle" | "uploading" | "processing" | "success" | "error"

// --- STYLES ---
// Using Fluent UI's makeStyles for scoped, theme-aware styling
const useStyles = makeStyles({
  wrapper: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    ...shorthands.gap("20px"),
  },
  dropzone: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "250px",
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border("2px", "dashed", tokens.colorNeutralStroke1),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    ...shorthands.padding("20px"),
    textAlign: "center",
    cursor: "pointer",
    transitionProperty: "all",
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    ":hover": {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
    },
  },
  dropzoneActive: {
    backgroundColor: tokens.colorBrandBackground2,
    ...shorthands.borderColor(tokens.colorBrandStroke1),
    transform: "scale(1.02)",
  },
  uploadIcon: {
    fontSize: "48px",
    color: tokens.colorBrandForeground1,
    marginBottom: "12px",
  },
  fileInfo: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("12px"),
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.padding("10px", "16px"),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke1),
    marginBottom: "20px",
  },
  fileIcon: {
    fontSize: "24px",
  },
  summaryCard: {
    width: "100%",
    padding: "16px",
  },
  summaryContent: {
    ...shorthands.padding("16px"),
    whiteSpace: "pre-wrap", // Preserves line breaks in the summary
    maxHeight: "400px",
    overflowY: "auto",
  },
  processingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    ...shorthands.gap("16px"),
    ...shorthands.padding("40px"),
  },
})

// --- HELPER FUNCTION ---
// A mock API call to simulate the backend process
const simulateApiCall = async (
  file: File,
  onProgress: (message: string) => void
) => {
  try {
    // --- File size check ---
    if (file.size > 10 * 1024 * 1024) {
      throw new Error(
        "File is too large. Please upload a file smaller than 10MB."
      )
    }

    // --- Step 1: Extract text from PDF using Azure Function ---
    onProgress("Extracting text from document...")
    const extractedText = await extractText(file)
    console.log("Extracted text:", extractedText)

    // --- Step 2: Call Power Automate Flow with extracted text ---
    onProgress("Sending extracted text to Power Automate for summarization...")

    const flowUrl =
      "https://prod-118.westeurope.logic.azure.com:443/workflows/49d30dc3a1a941778f199c672ff60038/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=toOKoaserMIwgLCDUzVDVxp_fJ7gO6TzUfvJ_GsLv-E"

    const requestBody = {
      ExtractedText: extractedText, // This must match your Flow’s expected schema
    }

    const response = await fetch(flowUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      const errText = await response.text()
      throw new Error(`Flow execution failed: ${response.status} - ${errText}`)
    }

    onProgress("Generating summary with AI Builder...")

    // Assuming Flow returns JSON with `summary` property
    const result = await response.json()
    console.log("Flow result:", result)

    const summary = result.summary || "No summary returned from Power Automate."
    return summary
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error("Error in simulateApiCall:", errorMessage)
    throw error
  }
}


// --- THE COMPONENT ---
export const Summarizer = () => {
  const styles = useStyles()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [summary, setSummary] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [processingMessage, setProcessingMessage] = useState("")
  const [isDragActive, setIsDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleReset = () => {
    setSelectedFile(null)
    setStatus("idle")
    setSummary("")
    setErrorMessage("")
    setProcessingMessage("")
  }

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0]
      if (
        file.type === "application/pdf" ||
        file.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        setSelectedFile(file)
        setErrorMessage("")
        setStatus("idle")
      } else {
        setErrorMessage(
          "Invalid file type. Please upload a PDF or Word document."
        )
        setStatus("error")
        setSelectedFile(null)
      }
    }
  }, [])

  const handleSummarize = async () => {
    if (!selectedFile) return

    setStatus("uploading")
    setErrorMessage("")
    setSummary("")

    try {
      const result = await simulateApiCall(selectedFile, setProcessingMessage)
      setSummary(result)
      setStatus("success")
    } catch (error: any) {
      setErrorMessage(error.message || "An unknown error occurred.")
      setStatus("error")
    }
  }

  // Drag and drop event handlers
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(true)
  }
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
  }
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const renderFileIcon = () => {
    if (!selectedFile) return null
    return selectedFile.type === "application/pdf" ? (
      <DocumentPdf24Regular className={styles.fileIcon} />
    ) : (
      <Document24Regular className={styles.fileIcon} />
    )
  }

  // --- RENDER LOGIC ---
  const renderContent = () => {
    switch (status) {
      case "uploading":
      case "processing":
        return (
          <div className={styles.processingContainer}>
            <Spinner size="huge" label={processingMessage} />
          </div>
        )

      case "success":
        return (
          <div className={styles.wrapper}>
            <Card className={styles.summaryCard}>
              <CardHeader
                image={
                  <CheckmarkCircle24Filled
                    style={{ color: tokens.colorPaletteGreenForeground1 }}
                  />
                }
                header={<Subtitle1>Summary Generated Successfully</Subtitle1>}
                description={<Body1>{selectedFile?.name}</Body1>}
              />
              <CardPreview className={styles.summaryContent}>
                <Body1>{summary}</Body1>
              </CardPreview>
            </Card>
            <Button appearance="primary" onClick={handleReset}>
              Summarize Another Document
            </Button>
          </div>
        )

      case "error":
        return (
          <div className={styles.wrapper}>
            <MessageBar intent="error">
              <MessageBarBody>
                <MessageBarTitle>
                  <ErrorCircle24Filled /> Error
                </MessageBarTitle>
                {errorMessage}
              </MessageBarBody>
            </MessageBar>
            <Button onClick={handleReset}>Try Again</Button>
          </div>
        )

      case "idle":
      default:
        return (
          <div className={styles.wrapper}>
            {selectedFile && (
              <div className={styles.fileInfo}>
                {renderFileIcon()}
                <Body1>{selectedFile.name}</Body1>
                <Button
                  icon={<Dismiss24Regular />}
                  appearance="subtle"
                  onClick={() => setSelectedFile(null)}
                  aria-label="Remove file"
                />
              </div>
            )}
            {!selectedFile && (
              <div
                className={mergeClasses(
                  styles.dropzone,
                  isDragActive && styles.dropzoneActive
                )}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragEnter} // Use enter logic for over
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  hidden
                  accept=".pdf,.docx"
                  onChange={e => handleFileSelect(e.target.files)}
                />
                <ArrowUpload24Regular className={styles.uploadIcon} />
                <Subtitle1>Drag and drop your file here</Subtitle1>
                <Body1>
                  or <Link>browse to upload</Link>
                </Body1>
                <Body1>Supports PDF and Word documents</Body1>
              </div>
            )}
            <Button
              size="large"
              appearance="primary"
              disabled={!selectedFile}
              onClick={handleSummarize}
            >
              Upload & Summarize
            </Button>
          </div>
        )
    }
  }

  return <>{renderContent()}</>
}
