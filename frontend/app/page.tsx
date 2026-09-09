'use client';

import React, { useState } from 'react';
import { ChevronDown, Menu, X, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export default function Home() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const navItems = [
    {
      name: 'Features',
      dropdown: ['Pantry Management', 'Recipe Generation']
    },
    {
      name: 'About',
      dropdown: ['The ', 'Contact Us']
    },
    {
      name: 'Pricing',
      dropdown: ['Free Plan']
    }
  ];

  return (
    <section className="h-screen w-full overflow-hidden relative">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260703_053131_1ec3dd1c-d627-44fb-ab20-6e1fce41b0d5.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/10 z-0"></div>

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col h-full w-full">
        {/* Navigation */}
        <nav className="w-full px-5 sm:px-6 md:px-12 lg:px-16 py-4 sm:py-5 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer z-50">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 12L12 22L22 12L12 2Z" fill="white" fillOpacity="0.5" />
              <path d="M12 6L6 12L12 18L18 12L12 6Z" fill="white" fillOpacity="0.9" />
            </svg>
            <span className="text-white text-lg sm:text-xl font-medium tracking-tight">CAT</span>
          </div>

          {/* Desktop Nav
          <div className="hidden lg:flex items-center gap-10">
            {navItems.map((item) => (
              <div
                key={item.name}
                className="relative"
                onMouseEnter={() => item.dropdown && setOpenDropdown(item.name)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button className="flex items-center gap-1.5 text-white/90 hover:text-white text-sm font-medium transition-colors">
                  {item.name}
                  {item.dropdown && (
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === item.name ? 'rotate-180' : ''}`} />
                  )}
                </button>

                {item.dropdown && openDropdown === item.name && (
                  <div className="!absolute top-full left-0 mt-2 liquid-glass rounded-xl py-3 px-2 min-w-[160px] shadow-xl animate-dropdown">
                    {item.dropdown.map((sub) => (
                      <a href="#" key={sub} className="block px-3 py-2 text-white/80 hover:text-white text-sm rounded-lg hover:bg-white/5 transition-colors">
                        {sub}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div> */}

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-6">
            {session ? (
              <>
                <div className="flex items-center gap-3">
                  {session.user?.image && (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      className="w-8 h-8 rounded-full border border-white/30"
                    />
                  )}
                  <span className="text-white/90 text-sm font-medium">
                    {session.user?.name}
                  </span>
                </div>
                <button
                  onClick={() => signOut()}
                  className="liquid-glass rounded-full px-4 py-2 text-white/80 text-sm font-medium hover:bg-white/10 transition-colors flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-white/90 hover:text-white text-sm font-medium transition-colors">Log in</Link>
                <Link href="/signup" className="liquid-glass rounded-full px-5 py-2 text-white text-sm font-medium hover:bg-white/10 transition-colors inline-block text-center">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden relative w-10 h-10 flex items-center justify-center z-50 text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu className={`absolute transition-all duration-300 ${mobileMenuOpen ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
            <X className={`absolute transition-all duration-300 ${mobileMenuOpen ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`} />
          </button>
        </nav>

        {/* Mobile Menu Dropdown */}
        <div
          className={`lg:hidden absolute top-[72px] left-4 right-4 z-40 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${mobileMenuOpen ? 'opacity-100 translate-y-0 visible' : 'opacity-0 -translate-y-4 invisible'}`}
        >
          <div className="bg-[#2C221C]/95 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-white/10">
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <div key={item.name} className="flex flex-col gap-2">
                  <div className="text-white font-medium text-lg">{item.name}</div>
                  {item.dropdown && (
                    <div className="flex flex-col gap-2 pl-4 border-l border-white/10 ml-2">
                      {item.dropdown.map((sub) => (
                        <a href="#" key={sub} className="text-white/70 hover:text-white text-sm transition-colors py-1">
                          {sub}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 flex flex-col gap-4">
              {session ? (
                <>
                  <div className="flex items-center gap-3 justify-center">
                    {session.user?.image && (
                      <img
                        src={session.user.image}
                        alt={session.user.name || "User"}
                        className="w-8 h-8 rounded-full border border-white/30"
                      />
                    )}
                    <span className="text-white font-medium">{session.user?.name}</span>
                  </div>
                  <button
                    onClick={() => signOut()}
                    className="bg-white/10 text-white rounded-full py-3 font-medium text-center"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-white text-center font-medium py-2">Log in</Link>
                  <Link href="/signup" className="bg-white text-gray-900 rounded-full py-3 font-medium text-center inline-block">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Hero Content */}
        <div className="flex-1 flex items-start justify-center pt-16 sm:pt-20 md:pt-24 px-5">
          <div className="text-center max-w-3xl">
            <h1 className="text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl leading-[1.05] tracking-[-0.02em]">
              Your cooking assistant. <span className="text-white/60"></span>
              <br />
            </h1>
            <h2 className="text-white text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl leading-[1.05] tracking-[-0.02em]"><span className="text-white/30"></span>
              <span className="text-white/30">Personalized Recipes.</span>
            </h2>
            <p className="text-white/80 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto mt-6 sm:mt-8">
              Manage your pantry, find cheap meals, and let AI figure out what the hell you're cooking tonight.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-6 sm:mt-8">
              <Link
                href={session ? "/dashboard" : "/login"}
                className="px-5 sm:px-6 py-2.5 sm:py-3 bg-white text-gray-900 text-sm font-semibold rounded-full hover:bg-white/90 transition-colors"
              >
                Start cooking
              </Link>
              <Link href={session ? "/dashboard" : "/login"} className="px-5 sm:px-6 py-2.5 sm:py-3 liquid-glass rounded-full text-white text-sm font-semibold hover:bg-white/10 transition-colors">
                See it live
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
