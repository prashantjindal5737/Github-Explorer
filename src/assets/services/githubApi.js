// services/githubApi.js
export const searchUsers = async (query, page = 1) => {
  const res = await fetch(
    `https://api.github.com/search/users?q=${query}&page=${page}&per_page=5`
  );
  if (!res.ok) throw new Error("Error fetching users");
  return res.json();
};

export const getRepos = async (username) => {
  const res = await fetch(
    `https://api.github.com/users/${username}/repos`
  );
  if (!res.ok) throw new Error("Error fetching repos");
  return res.json();
};