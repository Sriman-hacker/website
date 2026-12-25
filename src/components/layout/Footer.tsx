import { Link } from 'react-router-dom';
import { PROFILE } from '../../data/profile';

export function Footer() {
  return (
    <footer className="footer">
      <p>
        © {new Date().getFullYear()} {PROFILE.name}
      </p>
      <nav aria-label="Footer">
        <Link to="/publications">Publications</Link>
        <Link to="/archive">Academic archive</Link>
        <Link to="/cv">Printable profile</Link>
      </nav>
    </footer>
  );
}
