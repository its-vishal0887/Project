import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { vi } from "vitest";
import userReducer from "../redux/userSlice";
import TopicForm from "../components/TopicForm";
import * as api from "../services/api";

const renderTopicForm = (props = {}) => {
  const store = configureStore({
    reducer: { user: userReducer },
    preloadedState: { user: { userData: { user: { credits: 50 } } } },
  });

  const defaultProps = {
    setResult: vi.fn(),
    setLoading: vi.fn(),
    loading: false,
    setError: vi.fn(),
    ...props,
  };

  render(
    <Provider store={store}>
      <TopicForm {...defaultProps} />
    </Provider>,
  );

  return { ...defaultProps, store };
};

describe("TopicForm component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  test("shows validation error when submitted with empty topic", async () => {
    const { setError } = renderTopicForm();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /generate notes/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/please enter a topic/i);
    expect(setError).toHaveBeenCalledWith("Please fix the highlighted fields.");
  });

  test("submits valid topic and updates result", async () => {
    const mockData = { notes: "## OS Notes" };
    vi.spyOn(api, "generateNotes").mockResolvedValue({
      data: mockData,
      creditsLeft: 40,
    });

    const { setResult, setLoading, store } = renderTopicForm();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText("Topic"), "Operating Systems");
    await user.click(screen.getByRole("button", { name: /generate notes/i }));

    await waitFor(() => {
      expect(api.generateNotes).toHaveBeenCalledWith({
        topic: "Operating Systems",
        classLevel: "",
        examType: "",
        revisionMode: false,
        includeDiagram: false,
        includeChart: false,
      });
    });

    expect(setResult).toHaveBeenCalledWith(mockData);
    expect(setLoading).toHaveBeenLastCalledWith(false);
    expect(store.getState().user.userData.user.credits).toBe(40);
  });

  test("surfaces API error message on generation failure", async () => {
    vi.spyOn(api, "generateNotes").mockRejectedValue(
      new Error("Insufficient credits."),
    );

    const { setError } = renderTopicForm();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText("Topic"), "DBMS");
    await user.click(screen.getByRole("button", { name: /generate notes/i }));

    await waitFor(() => {
      expect(setError).toHaveBeenLastCalledWith("Insufficient credits.");
    });
  });
});
