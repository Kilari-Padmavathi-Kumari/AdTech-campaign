import { useAuth } from "../auth/useAuth.js";

export function useUsers() {
  const {
    users,
    currentUser,
    isSuperAdmin,
    addUser,
    updateUser,
    deleteUser,
  } = useAuth();

  function getUsers() {
    return users;
  }

  function saveUsers(userId, updatedUser) {
    return updateUser(userId, updatedUser);
  }

  return {
    users,
    currentUser,
    isSuperAdmin,
    getUsers,
    updateUser,
    saveUsers,
    addUser,
    deleteUser,
  };
}
