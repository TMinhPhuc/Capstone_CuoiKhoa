import { httpsNoLoading, httpsAdmin } from "./config";
import { mockLocationList } from "../data/mockData";

export const getLocationList = async (pageIndex = 1, pageSize = 8, keyword = "") => {
  try {
    const response = await httpsNoLoading.get(
      `/vi-tri/phan-trang-tim-kiem?pageIndex=${pageIndex}&pageSize=${pageSize}&keyword=${keyword}`
    );
    return response.data?.content?.data || response.data?.content || mockLocationList;
  } catch {
    return mockLocationList;
  }
};

export const getAllLocations = async () => {
  try {
    const response = await httpsNoLoading.get("/vi-tri");
    return response.data?.content || mockLocationList;
  } catch {
    return mockLocationList;
  }
};

export const createLocation = (locationData) => {
  return httpsAdmin.post("/vi-tri", locationData);
};

export const deleteLocation = (locationId) => {
  return httpsAdmin.delete(`/vi-tri/${locationId}`);
};