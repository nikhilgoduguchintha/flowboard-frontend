import { useNavigate } from "react-router-dom";
import { Button } from "../ui/Button";
import { ErrorPage } from "./ErrorPage";

export function ServerError() {
  const navigate = useNavigate();

  return (
    <ErrorPage
      code="500"
      title="Something went wrong on our side"
      message="The server couldn't finish this request. Your work is saved up to your last change. Try again in a moment."
      actions={
        <>
          <Button variant="secondary" onClick={() => navigate("/dashboard")}>
            Go to dashboard
          </Button>
          <Button onClick={() => window.location.reload()}>Try again</Button>
        </>
      }
    />
  );
}
