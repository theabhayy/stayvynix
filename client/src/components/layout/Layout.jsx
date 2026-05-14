import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileNav from './MobileNav';
import NotifPanel from '../shared/NotifPanel';
import useUIStore from '../../store/uiStore';

export default function Layout() {
  const { notifPanelOpen } = useUIStore();

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
      {notifPanelOpen && <NotifPanel />}
    </div>
  );
}
