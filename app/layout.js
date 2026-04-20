import './globals.css';
import Navbar from './components/Navbar';

export const metadata = {
  title: 'PoeHub - The Cockroach Community',
  description: 'PoeHub - the cockroach community forum'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}

