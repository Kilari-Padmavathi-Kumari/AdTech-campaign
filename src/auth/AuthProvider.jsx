import { useEffect } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { DEFAULT_USERS } from "../data/users.js";
import { AuthContext } from "./authContext.js";

const USERS_KEY = "adtech_users";
const CURRENT_USER_KEY = "adtech_current_user";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ["user", "admin", "superadmin"];

function getEmail(user) {
  return String(user.email || user.username || "").trim().toLowerCase();
}

function getNameFromEmail(email) {
  const name = email.split("@")[0].replace(/\d+$/, "");
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function hidePassword(user) {
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
}

function isAdminEmail(email) {
  return ["admin@adtech.com", "superadmin@adtech.com"].includes(email);
}

function normalizeUser(user) {
  const defaultUser = DEFAULT_USERS.find((item) => item.id === user.id);
  const email = getEmail(user) || defaultUser?.email || "";
  const role = ROLES.includes(user.role) ? user.role : defaultUser?.role || "user";

  return {
    ...defaultUser,
    ...user,
    name: user.name || defaultUser?.name || getNameFromEmail(email),
    email,
    username: email,
    role,
    status: user.status || "active",
    createdAt: user.createdAt || defaultUser?.createdAt || new Date().toISOString(),
  };
}

function keepOneSuperAdmin(users) {
  const superAdminId = DEFAULT_USERS.find((user) => user.role === "superadmin")?.id;

  return users.map((user) =>
    user.role === "superadmin" && user.id !== superAdminId
      ? { ...user, role: "admin" }
      : user
  );
}

function prepareUsers(users) {
  const normalizedUsers = keepOneSuperAdmin(users.map(normalizeUser));

  return DEFAULT_USERS.reduce((list, defaultUser) => {
    const index = list.findIndex(
      (user) => user.id === defaultUser.id || getEmail(user) === defaultUser.email
    );

    if (index === -1) {
      return [normalizeUser(defaultUser), ...list];
    }

    return list.map((user, userIndex) =>
      userIndex === index
        ? normalizeUser({
            ...user,
            name: defaultUser.name,
            email: defaultUser.email,
            username: defaultUser.email,
            password: defaultUser.password,
            role:
              defaultUser.role === "superadmin"
                ? "superadmin"
                : user.role,
          })
        : user
    );
  }, normalizedUsers);
}

function addDisplayIds(users) {
  let displayId = 0;

  return users.map((user) => {
    if (user.role === "superadmin") return user;
    displayId += 1;
    return { ...user, displayId: String(displayId) };
  });
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage(USERS_KEY, DEFAULT_USERS);
  const [currentUser, setCurrentUser] = useLocalStorage(CURRENT_USER_KEY, null);
  const displayUsers = addDisplayIds(users);
  const displayCurrentUser =
    displayUsers.find((user) => user.id === currentUser?.id) || currentUser;

  useEffect(() => {
    setUsers((latestUsers) => prepareUsers(latestUsers));
  }, [setUsers]);

  useEffect(() => {
    if (!currentUser) return;

    const latestUser = users.find((user) => user.id === currentUser.id);
    const safeUser = latestUser ? hidePassword(latestUser) : null;

    if (JSON.stringify(safeUser) !== JSON.stringify(currentUser)) {
      setCurrentUser(safeUser);
    }
  }, [currentUser, setCurrentUser, users]);

  function login(email, password) {
    const loginEmail = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(loginEmail)) {
      return { ok: false, message: "Enter a valid email address" };
    }

    const latestUsers = prepareUsers(users);
    const user = latestUsers.find((item) => getEmail(item) === loginEmail);

    if (user && user.role !== "user" && user.password !== password) {
      return { ok: false, message: "Invalid email or password." };
    }

    if (!user && !loginEmail.endsWith("@adtech.com")) {
      return { ok: false, message: "Please enter a valid AdTech email address." };
    }

    const loginUser =
      user ||
      normalizeUser({
        id: `user-${Date.now()}`,
        name: getNameFromEmail(loginEmail),
        email: loginEmail,
        password,
        role: "user",
      });

    if (!user) {
      setUsers((latestUsers) => [...latestUsers, loginUser]);
    }

    const safeUser = hidePassword(loginUser);
    setCurrentUser(safeUser);
    return { ok: true, user: safeUser };
  }

  function signup(name, email, password) {
    const signupName = name.trim();
    const signupEmail = email.trim().toLowerCase();

    if (!signupName) {
      return { ok: false, message: "Name is required" };
    }

    if (!EMAIL_PATTERN.test(signupEmail)) {
      return { ok: false, message: "Enter a valid email address" };
    }

    if (!signupEmail.endsWith("@adtech.com")) {
      return { ok: false, message: "Email must end with @adtech.com" };
    }

    if (isAdminEmail(signupEmail)) {
      return { ok: false, message: "Use login for admin accounts" };
    }

    if (users.some((user) => getEmail(user) === signupEmail)) {
      return { ok: false, message: "Account already exists. Please login." };
    }

    const user = normalizeUser({
      id: `user-${Date.now()}`,
      name: signupName,
      email: signupEmail,
      password,
      role: "user",
    });

    setUsers((latestUsers) => [...latestUsers, user]);
    const safeUser = hidePassword(user);
    setCurrentUser(safeUser);
    return { ok: true, user: safeUser };
  }

  function logout() {
    setCurrentUser(null);
  }

  function addUser(email, password, role) {
    if (displayCurrentUser?.role !== "superadmin") {
      return { ok: false, message: "Only super admin can add users" };
    }

    const newEmail = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(newEmail)) {
      return { ok: false, message: "Enter a valid email address" };
    }

    if (password.length < 6) {
      return { ok: false, message: "Password must be at least 6 characters" };
    }

    if (users.some((user) => getEmail(user) === newEmail)) {
      return { ok: false, message: "Email already exists" };
    }

    const user = normalizeUser({
      id: `user-${Date.now()}`,
      name: getNameFromEmail(newEmail),
      email: newEmail,
      password,
      role: role === "admin" ? "admin" : "user",
    });

    setUsers((latestUsers) => [...latestUsers, user]);
    return { ok: true, user: hidePassword(user) };
  }

  function updateUser(userId, updatedUser) {
    if (displayCurrentUser?.role !== "superadmin") {
      return { ok: false, message: "Only super admin can edit users" };
    }

    const nextEmail = getEmail(updatedUser);

    if (!EMAIL_PATTERN.test(nextEmail)) {
      return { ok: false, message: "Enter a valid email address" };
    }

    if (users.some((user) => user.id !== userId && getEmail(user) === nextEmail)) {
      return { ok: false, message: "Email already exists" };
    }

    setUsers((latestUsers) =>
      latestUsers.map((user) =>
        user.id === userId
          ? normalizeUser({ ...user, ...updatedUser, email: nextEmail })
          : user
      )
    );

    return { ok: true };
  }

  function deleteUser(userId) {
    if (displayCurrentUser?.role !== "superadmin") {
      return { ok: false, message: "Only super admin can delete users" };
    }

    if (userId === displayCurrentUser.id) {
      return { ok: false, message: "You cannot delete your own account" };
    }

    setUsers((latestUsers) =>
      latestUsers.filter((user) => user.id !== userId || user.role === "superadmin")
    );
    return { ok: true };
  }

  return (
    <AuthContext.Provider
      value={{
        users: displayUsers,
        currentUser: displayCurrentUser,
        isAuthenticated: Boolean(displayCurrentUser),
        isAdmin: displayCurrentUser?.role === "admin",
        isSuperAdmin: displayCurrentUser?.role === "superadmin",
        login,
        signup,
        logout,
        addUser,
        updateUser,
        deleteUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
