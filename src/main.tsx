import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import { FluentProvider, webLightTheme } from "@fluentui/react-components"
import "./index.css"
import PowerProvider from "./PowerProvider"

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <FluentProvider theme={webLightTheme}>
      <PowerProvider>
        <App />
      </PowerProvider>
    </FluentProvider>
  </React.StrictMode>
)
