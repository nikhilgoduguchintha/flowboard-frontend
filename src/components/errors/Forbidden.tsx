import { useNavigate } from "react-router-dom";
import { Button } from "../ui/Button";
import { ErrorPage } from "./ErrorPage";

export function Forbidden() {
  const navigate = useNavigate();

  return (
    <ErrorPage
      code="403"
      title="You don't have access"
      message="You're not a member of this project. Ask its project manager to invite you if you need it."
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
