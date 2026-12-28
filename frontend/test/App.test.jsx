import { transferableAbortController } from "node:util";
import { afterEach, beforeAll, expect, inject, test, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

let App;
const api = inject("api");
beforeAll(async () => {
  // Node fetch needs a native AbortSignal instead of jsdom's implementation.
  vi.stubGlobal("AbortController", function () {
    return transferableAbortController();
  });
  vi.stubEnv("VITE_API_URL", api);
  App = (await import("../src/App")).default;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const list = async () => (await (await fetch(api + "/tasks")).json()).tasks;

test("task edits, search, completion and deletion persist through Express", async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("Nothing on this list");
  await user.type(screen.getByLabelText("Task title"), "Submit");
  await user.click(screen.getByRole("button", { name: "Add task" }));
  await user.click(await screen.findByLabelText("Edit Submit"));
  await user.type(screen.getByLabelText("Edit task title"), " project");
  await user.type(screen.getByLabelText("Edit task details"), "Monday");
  await user.click(screen.getByText("Save"));
  await user.click(await screen.findByLabelText("Complete Submit project"));
  await screen.findByLabelText("Mark Submit project active");
  expect(await list()).toMatchObject([{ title: "Submit project", description: "Monday", completed: true }]);
  cleanup();
  render(<App />);
  await screen.findByLabelText("Mark Submit project active");
  await user.click(screen.getByRole("tab", { name: "In progress" }));
  await screen.findByText("Nothing on this list");
  await user.click(screen.getByRole("tab", { name: "Completed" }));
  await screen.findByText("Submit project");
  const search = screen.getByRole("searchbox");
  await user.type(search, "missing");
  await screen.findByText("Nothing on this list");
  await user.clear(search);
  await user.type(search, "monday");
  await user.click(await screen.findByLabelText("Delete Submit project"));
  await screen.findByText("Nothing on this list");
  expect(await list()).toEqual([]);
}, 15000);

test("failed reads offer retry and failed saves preserve the draft", async () => {
  const user = userEvent.setup();
  const requests = vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("offline"));
  render(<App />);
  expect((await screen.findByRole("alert")).textContent).toContain("Could not connect");
  await user.click(screen.getByText("Try again"));
  await screen.findByText("Nothing on this list");
  const field = screen.getByLabelText("Task title");
  await user.type(field, "Keep this");
  requests.mockRejectedValueOnce(new Error("offline"));
  await user.click(screen.getByText("Add task"));
  await screen.findByRole("alert");
  expect(field.value).toBe("Keep this");
  expect(await list()).toEqual([]);
});

test("a late search response cannot replace the current results", async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("Nothing on this list");
  let finish;
  const slow = new Promise((resolve) => { finish = resolve; });
  const requests = vi.spyOn(globalThis, "fetch").mockReturnValueOnce(slow);
  const search = screen.getByRole("searchbox");
  await user.type(search, "old");
  await waitFor(() => expect(requests).toHaveBeenCalledOnce());
  await user.clear(search);
  await user.type(search, "new");
  await screen.findByText("Nothing on this list");
  expect(requests.mock.calls[0][1].signal.aborted).toBe(true);
  await act(async () => {
    finish(Response.json({ tasks: [{ _id: "old", title: "Old result" }] }));
  });
  expect(screen.queryByText("Old result")).toBeNull();
});
