import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FB]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
