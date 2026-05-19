import { Link } from 'react-router-dom';
import { Flame, Twitter, Github, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
                <Flame size={20} className="text-white" />
              </div>
              <span className="font-display font-bold text-2xl text-white">CrowdFund</span>
            </Link>
            <p className="text-zinc-500 leading-relaxed mb-6 max-w-sm">
              India's most rewarding crowdfunding platform. Back projects you believe in and earn exclusive rewards.
            </p>
            <div className="flex gap-3">
              {[Twitter, Github, Instagram].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center text-zinc-500 hover:text-white hover:border-zinc-600 transition-all">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-3 text-zinc-500">
              {[['Explore Campaigns', '/campaigns'], ['Start a Campaign', '/create-campaign'], ['How it Works', '#'], ['Rewards Program', '/rewards']].map(([label, href]) => (
                <li key={label}><Link to={href} className="hover:text-white transition-colors text-sm">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-3 text-zinc-500">
              {[['About Us', '#'], ['Blog', '#'], ['Careers', '#'], ['Contact', '#'], ['Privacy Policy', '#']].map(([label, href]) => (
                <li key={label}><a href={href} className="hover:text-white transition-colors text-sm">{label}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-zinc-900 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-zinc-600 text-sm">© 2025 CrowdFund. All rights reserved.</p>
          <p className="text-zinc-700 text-sm">Payments secured by Razorpay · Made with ❤️ in India</p>
        </div>
      </div>
    </footer>
  );
}
