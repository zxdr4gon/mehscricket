import { TEAM } from '../../config/team';
import { DataStatus } from './DataStatus';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <p>{TEAM.name}</p>
        </div>
        <DataStatus />
      </div>
    </footer>
  );
}
