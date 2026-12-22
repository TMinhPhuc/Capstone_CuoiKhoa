import axiosClient from "./axios";

const authApi = {
  login: (payload) =>
    axiosClient.post("/auth/signin", payload, {
      headers: {
        "Content-Type": "application/json-patch+json",
      },
    }),
};

export default authApi;