import { useNavigate } from "react-router-dom";
import { Button } from "../ui/Button";
import { ErrorPage } from "./ErrorPage";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <ErrorPage
      code="404"
      title="Page not found"
      message="This page doesn't exist, or it has moved. Check the link, or head back."
      actions={
        <>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            Go back
          </Button>
          <Button onClick={() => navigate("/dashboard")}>Go to dashboard</Button>
        </>
      }
    />
  );
}
