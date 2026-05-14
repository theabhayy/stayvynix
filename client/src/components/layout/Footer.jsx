import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Linkedin, Github, Mail } from 'lucide-react';
import './Footer.css';

const footerLinks = {
  Discover: [
    { label: 'Explore Stays', to: '/explore' },
    { label: 'AI Match', to: '/ai-match' },
    { label: 'Travel Circles', to: '/circles' },
    { label: 'Featured Properties', to: '/explore?featured=true' },
  ],
  Hosting: [
    { label: 'Become a Host', to: '/host' },
    { label: 'Host Dashboard', to: '/host' },
    { label: 'Listing Tips', to: '#' },
    { label: 'Community Forum', to: '#' },
  ],
  Support: [
    { label: 'Help Center', to: '#' },
    { label: 'Safety Info', to: '#' },
    { label: 'Cancellation Policy', to: '#' },
    { label: 'Contact Us', to: '#' },
  ],
  Company: [
    { label: 'About Us', to: '#' },
    { label: 'Careers', to: '#' },
    { label: 'Press', to: '#' },
    { label: 'Investors', to: '#' },
  ],
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-glow" />
      <div className="container">
        <div className="footer-top">
          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span>✦</span>
              Stay<span className="footer-logo-accent">vynix</span>
            </Link>
            <p className="footer-tagline">
              AI-powered travel experiences for the modern explorer. Find your perfect stay, anywhere in the world.
            </p>
            <div className="footer-social">
              {[
                { Icon: Instagram, href: '#', label: 'Instagram' },
                { Icon: Twitter, href: '#', label: 'Twitter' },
                { Icon: Linkedin, href: '#', label: 'LinkedIn' },
                { Icon: Github, href: '#', label: 'GitHub' },
              ].map(({ Icon, href, label }) => (
                <a key={label} href={href} className="social-link" aria-label={label}>
                  <Icon size={18} />
                </a>
              ))}
            </div>
            {/* Newsletter */}
            <div className="footer-newsletter">
              <p className="newsletter-title">Get travel inspiration</p>
              <div className="newsletter-form">
                <input type="email" placeholder="Enter your email" className="newsletter-input" />
                <button className="btn btn-primary btn-sm">
                  <Mail size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="footer-links">
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category} className="footer-col">
                <h4 className="footer-col-title">{category}</h4>
                <ul className="footer-col-list">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to} className="footer-link">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p className="footer-copy">© {new Date().getFullYear()} Stayvynix. All rights reserved.</p>
          <div className="footer-legal">
            <a href="#" className="footer-legal-link">Privacy Policy</a>
            <a href="#" className="footer-legal-link">Terms of Service</a>
            <a href="#" className="footer-legal-link">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
