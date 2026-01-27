import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import './MainLayout.css';

export default function MainLayout({ children, user, onLogout }) {
  return (
    <div className="layout-root">
      <Sidebar user={user} onLogout={onLogout} />
      <div className="content-wrapper">
        <main className="main-content">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}