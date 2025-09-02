import {
  makeStyles,
  shorthands,
  tokens,
  Title1,
} from "@fluentui/react-components"
import { DocumentLink24Filled } from "@fluentui/react-icons"
import { Summarizer } from "./Summarizer"

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    ...shorthands.gap("24px"),
    width: "100%",
    maxWidth: "800px",
    ...shorthands.padding("20px"),
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("12px"),
    color: tokens.colorNeutralForeground1,
  },
})

function App() {
  const styles = useStyles()

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <DocumentLink24Filled />
        <Title1>AI Document Summarizer</Title1>
      </header>
      <Summarizer />
    </div>
  )
}

export default App
