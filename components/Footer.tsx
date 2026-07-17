import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="w-full border-t border-zinc-200/60 bg-white py-16 mt-auto relative z-25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 sm:gap-8 pb-12 border-b border-zinc-200/60">
          
          {/* Brand Col */}
          <div className="space-y-4 col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center group">
              <div className="relative flex items-center justify-center overflow-hidden bg-transparent p-0">
                <Image 
                  src="/logo.png" 
                  alt="HireLens Logo" 
                  width={124}
                  height={34}
                  quality={100}
                  className="h-8.5 w-auto object-contain transition-all duration-500" 
                />
              </div>
            </Link>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-[200px]">
              Next-generation hiring and career matching analytics.
            </p>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-900">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-zinc-650">
              <li>
                <Link href="/jobs" className="hover:text-indigo-600 transition-colors">
                  Explore Careers
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-indigo-600 transition-colors">
                  Post Job Role
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-indigo-600 transition-colors">
                  HR Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Vision Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-900">
              Company
            </h4>
            <ul className="space-y-2 text-xs text-zinc-655">
              <li>
                <Link href="/#about" className="hover:text-indigo-600 transition-colors">
                  Our Mission
                </Link>
              </li>
              <li>
                <Link href="/#vision" className="hover:text-indigo-600 transition-colors">
                  Vision Scope
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-indigo-600 transition-colors">
                  Enterprise Partners
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-900">
              Resources
            </h4>
            <ul className="space-y-2 text-xs text-zinc-655">
              <li>
                <a 
                  href="https://wa.me/923484477949" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-indigo-600 transition-colors"
                >
                  Contact Support
                </a>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-indigo-600 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-indigo-600 transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Copy block */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-xs text-zinc-500">
          <p>&copy; {new Date().getFullYear()} HireLens. All rights reserved.</p>
          <p className="tracking-widest uppercase text-[10px] font-bold text-zinc-400">Refining Professional Recruitment</p>
        </div>
      </div>
    </footer>
  );
}
