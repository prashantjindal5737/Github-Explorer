// App.jsx
import React, { useState, useEffect } from "react";
import { searchUsers, getRepos } from "./assets/services/githubApi";
import { useDebounce } from "./assets/hook/useDebounce";
import UserCard from "./assets/components/Usercard";
import RepoCard from "./assets/components/RepoCard";
import "./App.css";

function App() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const [users, setUsers] = useState([]);
  const [repos, setRepos] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  const [userPage, setUserPage] = useState(1);
  const [repoPage, setRepoPage] = useState(1);

  const [sortType, setSortType] = useState("");
  const [language, setLanguage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [theme, setTheme] = useState("dark");

  const [bookmarks, setBookmarks] = useState([]);

  // load bookmarks + theme
  useEffect(() => {
    setBookmarks(JSON.parse(localStorage.getItem("bookmarks")) || []);
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  // fetch users
  useEffect(() => {
    if (!debouncedQuery) return;

    setLoading(true);
    searchUsers(debouncedQuery, userPage)
      .then((data) => setUsers(data.items || []))
      .catch(() => setError("Error"))
      .finally(() => setLoading(false));
  }, [debouncedQuery, userPage]);

  useEffect(() => setUserPage(1), [debouncedQuery]);

  const handleUserClick = async (username) => {
    setSelectedUser(username);
    setLoading(true);
    try {
      const data = await getRepos(username);
      setRepos(data);
    } catch {
      setError("Repo error");
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = (repo) => {
    const exists = bookmarks.find((b) => b.id === repo.id);
    if (exists) {
      setBookmarks(bookmarks.filter((b) => b.id !== repo.id));
    } else {
      setBookmarks([...bookmarks, repo]);
    }
  };

  const processedRepos = [...repos]
    .filter((r) => (language ? r.language === language : true))
    .sort((a, b) => {
      if (sortType === "stars") return b.stargazers_count - a.stargazers_count;
      if (sortType === "forks") return b.forks_count - a.forks_count;
      return 0;
    });

  const perPage = 5;
  const start = (repoPage - 1) * perPage;
  const paginatedRepos = processedRepos.slice(start, start + perPage);

  useEffect(() => setRepoPage(1), [repos, sortType, language]);

  return (
    <div className="container">
      <h1>GitHub Explorer</h1>

      <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
        Toggle Theme
      </button>

      <input
        className="search"
        placeholder="Search users..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}

      <div className="grid">
        {users.map((u) => (
          <UserCard key={u.id} user={u} onClick={handleUserClick} />
        ))}
      </div>

      <div className="pagination">
        <button onClick={() => setUserPage(p => Math.max(p - 1, 1))}>Prev</button>
        <span>{userPage}</span>
        <button disabled={users.length < 5} onClick={() => setUserPage(p => p + 1)}>Next</button>
      </div>

      {selectedUser && (
        <>
          <h2>{selectedUser} Repos</h2>

          <div className="controls">
            <select onChange={(e) => setSortType(e.target.value)}>
              <option value="">Sort</option>
              <option value="stars">Stars</option>
              <option value="forks">Forks</option>
            </select>

            <select onChange={(e) => setLanguage(e.target.value)}>
              <option value="">All</option>
              {[...new Set(repos.map(r => r.language))].map(l => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>

          <div className="grid">
            {paginatedRepos.map((repo) => (
              <RepoCard
                key={repo.id}
                repo={repo}
                toggleBookmark={toggleBookmark}
                bookmarks={bookmarks}
              />
            ))}
          </div>

          <div className="pagination">
            <button onClick={() => setRepoPage(p => Math.max(p - 1, 1))}>Prev</button>
            <span>{repoPage}</span>
            <button
              disabled={start + perPage >= processedRepos.length}
              onClick={() => setRepoPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;