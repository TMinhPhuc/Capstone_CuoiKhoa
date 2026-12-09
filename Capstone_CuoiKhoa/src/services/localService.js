export const userLocalStorage = {
  get: () => {
    const raw =
      localStorage.getItem("user") || localStorage.getItem("currentUser");
    return raw ? JSON.parse(raw) : null;
  },
  set: (userData) => {
    const json = JSON.stringify(userData);
    localStorage.setItem("user", json);
    localStorage.setItem("currentUser", json);
  },
  remove: () => {
    localStorage.removeItem("user");
    localStorage.removeItem("currentUser");
  },
};

export const userAdminLocalStorage = {
  get: () => {
    const raw = localStorage.getItem("userAdmin");
    return raw ? JSON.parse(raw) : null;
  },
  set: (adminData) => {
    localStorage.setItem("userAdmin", JSON.stringify(adminData));
  },
  remove: () => {
    localStorage.removeItem("userAdmin");
  },
};