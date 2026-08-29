import { Spinner } from "react-bootstrap";

interface PageLoaderProps {
  text?: string;
}

export default function PageLoader({ text = "Loading..." }: PageLoaderProps) {
  return (
    <div className="page-loader">
      <Spinner animation="border" variant="light" className="mb-3" />

      <h4 className="text-light">{text}</h4>
    </div>
  );
}
