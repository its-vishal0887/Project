import axios from "axios";
import { setUserData } from "../redux/userSlice";

export const serverUrl =
  import.meta.env.VITE_SERVER_URL || "http://localhost:8080";

export const apiClient = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
});

export const extractErrorMessage = (error, fallback = "Something went wrong") => {
  return error?.response?.data?.message || error?.message || fallback;
};

export const googleSignIn = async ({ idToken }) => {
  try {
    const { data } = await apiClient.post("/api/v1/auth/google-auth", {
      idToken,
    });
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Google sign-in failed"));
  }
};

export const logoutUser = async () => {
  try {
    const { data } = await apiClient.get("/api/v1/auth/logout");
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Logout failed"));
  }
};

export const getCurrentUser = async (dispatch) => {
  try {
    const { data } = await apiClient.get("/api/v1/user/currentuser");
    dispatch(setUserData(data));
    return data;
  } catch {
    return null;
  }
};

export const generateNotes = async (payload) => {
  try {
    const { data } = await apiClient.post("/api/v1/notes/generate-notes", payload);
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to generate notes"));
  }
};

export const getMyNotes = async () => {
  try {
    const { data } = await apiClient.get("/api/v1/notes/getnotes");
    return data.notes || [];
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to load saved notes"));
  }
};

export const getNoteById = async (noteId) => {
  try {
    const { data } = await apiClient.get(`/api/v1/notes/${noteId}`);
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to load note details"));
  }
};

export const updateNote = async (noteId, payload) => {
  try {
    const { data } = await apiClient.patch(`/api/v1/notes/${noteId}`, payload);
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to update note"));
  }
};

export const deleteNote = async (noteId) => {
  try {
    const { data } = await apiClient.delete(`/api/v1/notes/${noteId}`);
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to delete note"));
  }
};

export const createCreditOrder = async (amount) => {
  try {
    const { data } = await apiClient.post("/api/v1/credit/order", { amount });
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to initiate payment"));
  }
};

export const downloadPDF = async (data) => {
  try {
    const response = await apiClient.post(
      "/api/v1/pdf/generate-pdf",
      { result: data },
      { responseType: "blob" },
    );

    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "Notely-Notes.pdf";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error(extractErrorMessage(error, "PDF download failed"));
  }
};
