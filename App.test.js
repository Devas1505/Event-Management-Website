import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

function renderApp(path = "/") {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

test("renders the EventSphere home page", async () => {
  renderApp();
  expect(await screen.findByRole("heading", { name: /we create the function you imagine/i })).toBeInTheDocument();
  expect(screen.getByText(/portfolio demo mode/i)).toBeInTheDocument();
});

test("navigates to events and filters by search", async () => {
  renderApp("/events");
  expect(await screen.findByRole("heading", { name: /ticketed events/i })).toBeInTheDocument();
  fireEvent.change(screen.getByPlaceholderText(/search by name or city/i), { target: { value: "TechPulse" } });
  expect(screen.getByText("TechPulse Summit")).toBeInTheDocument();
  expect(screen.queryByText("Luminary Gala 2026")).not.toBeInTheDocument();
});

test("opens secure sign-up and validates required values", async () => {
  renderApp();
  const signIn = await screen.findByRole("button", { name: /sign in/i });
  fireEvent.click(signIn);
  fireEvent.click(screen.getByRole("button", { name: /create account/i }));
  await waitFor(() => expect(screen.getByText(/name is required/i)).toBeInTheDocument());
  expect(screen.getByText(/use at least 8 characters/i)).toBeInTheDocument();
});

test("service preferences support individual choices and All Services", async () => {
  renderApp();
  fireEvent.click(await screen.findByRole("button", { name: /sign in/i }));
  const gala = screen.getByRole("checkbox", { name: "Wedding" });
  const music = screen.getByRole("checkbox", { name: "Birthday" });
  const allEvents = screen.getByRole("checkbox", { name: "All Services" });

  fireEvent.click(gala);
  fireEvent.click(music);
  expect(gala).toBeChecked();
  expect(music).toBeChecked();

  fireEvent.click(allEvents);
  expect(allEvents).toBeChecked();
  expect(gala).not.toBeChecked();
  expect(music).not.toBeChecked();
});

test("registration asks for an explicit notification choice", async () => {
  renderApp();
  fireEvent.click(await screen.findByRole("button", { name: /sign in/i }));
  expect(screen.getByText(/how may eventsphere contact you/i)).toBeInTheDocument();
  const email = screen.getByRole("checkbox", { name:/email send offers/i });
  const sms = screen.getByRole("checkbox", { name:/text message.*send offers/i });
  const none = screen.getByRole("checkbox", { name:/no promotional notifications/i });

  fireEvent.click(email);
  fireEvent.click(sms);
  expect(email).toBeChecked();
  expect(sms).toBeChecked();

  fireEvent.click(none);
  expect(none).toBeChecked();
  expect(email).not.toBeChecked();
  expect(sms).not.toBeChecked();
});

test("asks whether the customer wants to choose ticket quantity", async () => {
  sessionStorage.setItem("eventsphere-user", JSON.stringify({
    id: "user-1", name: "Test Customer", email: "test@example.com",
    phone: "9876543210", preferences: ["All Events"], role: "customer",
  }));
  renderApp("/events");
  const eventTitle = await screen.findByText("Startup Pitch Night");
  fireEvent.click(eventTitle.closest(".ev-card").querySelector(".btn-book"));

  expect(screen.getByText(/would you like to choose the number of tickets/i)).toBeInTheDocument();
  expect(screen.queryByLabelText(/^number of tickets$/i)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("radio", { name: /yes, choose quantity/i }));
  expect(screen.getByLabelText(/^number of tickets$/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("radio", { name: /no, book 1 ticket/i }));
  expect(screen.getByText("1 ticket")).toBeInTheDocument();
});

test("custom functions use a consultation request instead of ticket booking", async () => {
  renderApp("/plan-function");
  expect(await screen.findByRole("heading", { name: /plan your function/i })).toBeInTheDocument();
  expect(screen.getByText(/request for planning and quotation—not a ticket purchase/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /request a consultation/i })).toBeInTheDocument();
  expect(screen.queryByText(/number of tickets/i)).not.toBeInTheDocument();
});

test("recommends nearby venue types from city and venue budget", async () => {
  renderApp("/plan-function");
  await screen.findByRole("heading", { name: /plan your function/i });
  fireEvent.change(screen.getByLabelText(/city \/ area/i), { target:{ value:"Ahmedabad" } });
  const budget = screen.getByLabelText(/venue price range/i);

  fireEvent.change(budget, { target:{ value:"25000-50000" } });
  expect(screen.getByRole("heading", { name:/banquet halls and community halls/i })).toBeInTheDocument();

  fireEvent.change(budget, { target:{ value:"50000-100000" } });
  expect(screen.getByRole("heading", { name:/2–3 star hotels/i })).toBeInTheDocument();

  fireEvent.change(budget, { target:{ value:"above-100000" } });
  expect(screen.getByRole("heading", { name:/5-star hotels and luxury venues/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name:/open full map/i })).toHaveAttribute("href", expect.stringContaining("Ahmedabad"));
  expect(screen.getByTitle(/5-star hotels and luxury venues near ahmedabad/i)).toHaveAttribute("src", expect.stringContaining("output=embed"));
});
