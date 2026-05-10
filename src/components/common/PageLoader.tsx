import { Spinner } from "react-bootstrap";

interface PageLoaderProps {
  text?: string;
}

export default function PageLoader({ text = "Loading..." }: PageLoaderProps) {
  return (
    <div
      style={{
        backgroundColor: "var(--app-bg)",
        minHeight: "calc(100vh - 56px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Spinner animation="border" variant="light" className="mb-3" />

      <h4 className="text-light">{text}</h4>
    </div>
  );
}
