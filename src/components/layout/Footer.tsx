import { TEAM } from '../../config/team';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>{TEAM.name}</p>
        <p>Statistics are taken from the team&apos;s published season records.</p>
      </div>
    </footer>
  );
}
