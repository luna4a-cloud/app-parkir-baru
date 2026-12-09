import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import './DashboardLayout.css';
export default function DashboardLayout({ title, children }) {
    return <div className="shell">
        <Sidebar />
        <main className="workspace"><Navbar title={title}/>{children}</main>
    </div>;
}
