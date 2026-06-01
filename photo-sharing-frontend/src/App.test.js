import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders the login screen when no user is logged in", () => {
  render(<App />);
  expect(screen.getByText(/please login/i)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
});
