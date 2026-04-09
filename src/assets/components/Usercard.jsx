// components/UserCard.jsx
function UserCard({ user, onClick }) {
  return (
    <div className="card user-card" onClick={() => onClick(user.login)}>
      <img src={user.avatar_url} alt="" />
      <h3>{user.login}</h3>
    </div>
  );
}
export default UserCard;