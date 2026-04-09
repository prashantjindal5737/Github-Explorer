// components/RepoCard.jsx
function RepoCard({ repo, toggleBookmark, bookmarks }) {
  const isSaved = bookmarks.some((b) => b.id === repo.id);

  return (
    <div className="card repo-card">
      <h4>{repo.name}</h4>
      <p>{repo.description || "No description"}</p>

      <div className="repo-stats">
         {repo.stargazers_count}
         {repo.forks_count}
      </div>

      <span className="lang">{repo.language}</span>

      <button onClick={() => toggleBookmark(repo)}>
        {isSaved ? "Saved" : "Bookmark"}
      </button>
    </div>
  );
}
export default RepoCard;