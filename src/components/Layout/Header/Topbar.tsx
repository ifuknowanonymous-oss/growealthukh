"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { headerData } from "./Navigation/menuData";
import Logo from "./Logo";
import HeaderLink from "./Navigation/HeaderLink";
import MobileHeaderLink from "./Navigation/MobileHeaderLink";
import Signin from "@/components/Auth/SignIn";
import SignUp from "@/components/Auth/SignUp";
import { Icon } from "@iconify/react";
import { useAuth } from "@/context/AuthContext";

const Topbar: React.FC = () => {
  const pathUrl = usePathname();
  const { isLoggedIn } = useAuth();

  const [navbarOpen, setNavbarOpen] = useState(false);
  const [sticky, setSticky] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);

  const signInRef = useRef<HTMLDivElement>(null);
  const signUpRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    setSticky(window.scrollY >= 80);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      signInRef.current &&
      !signInRef.current.contains(event.target as Node)
    ) {
      setIsSignInOpen(false);
    }
    if (
      signUpRef.current &&
      !signUpRef.current.contains(event.target as Node)
    ) {
      setIsSignUpOpen(false);
    }
    if (
      mobileMenuRef.current &&
      !mobileMenuRef.current.contains(event.target as Node) &&
      navbarOpen
    ) {
      setNavbarOpen(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [navbarOpen, isSignInOpen, isSignUpOpen]);

  useEffect(() => {
    if (isSignInOpen || isSignUpOpen || navbarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isSignInOpen, isSignUpOpen, navbarOpen]);

  // Hide topbar on dashboard and admin routes — do this after hooks to keep hook order stable
  if (pathUrl && (pathUrl.startsWith("/dashboard") || pathUrl.startsWith("/admin"))) {
    return null;
  }

  return (
    <header
      className={`fixed top-0 z-40 w-full transition-all duration-300 ${
        sticky
          ? "bg-[#0B0F19] shadow-lg py-3 border-b border-white border-opacity-10"
          : "bg-transparent pt-6 pb-3"
      }`}
    >
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Logo />
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden lg:flex items-center gap-10 flex-grow justify-center">
            {headerData.map((item, index) => (
              <HeaderLink key={index} item={item} />
            ))}
          </nav>

          {/* Auth Buttons - Desktop */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => setIsSignInOpen(true)}
              className="px-6 py-2 text-white hover:text-[#04b4d4] transition-colors duration-300 font-medium"
            >
              Sign In
            </button>
            <button
              onClick={() => setIsSignUpOpen(true)}
              className="px-6 py-2 bg-[#04b4d4] hover:bg-[#03a0bc] text-[#0B0F19] font-semibold rounded-lg transition-all duration-300"
            >
              Get Started
            </button>
          </div>

          {/* Sign In Modal */}
          {isSignInOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div
                ref={signInRef}
                className="relative w-full max-w-md overflow-hidden rounded-lg px-8 pt-14 pb-8 bg-[#0B0F19] shadow-xl"
              >
                <button
                  onClick={() => setIsSignInOpen(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-white hover:bg-opacity-10 rounded-lg"
                  aria-label="Close Sign In Modal"
                >
                  <Icon icon="tabler:x" className="text-white text-24" />
                </button>
                <Signin />
              </div>
            </div>
          )}

          {/* Sign Up Modal - scrollable so Get OTP and all fields are visible */}
          {isSignUpOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div
                ref={signUpRef}
                className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-lg px-8 pt-14 pb-8 bg-[#0B0F19] shadow-xl"
              >
                <button
                  onClick={() => setIsSignUpOpen(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-white hover:bg-opacity-10 rounded-lg"
                  aria-label="Close Sign Up Modal"
                >
                  <Icon icon="tabler:x" className="text-white text-24" />
                </button>
                <SignUp />
              </div>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setNavbarOpen(!navbarOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
            aria-label="Toggle mobile menu"
          >
            <Icon
              icon={navbarOpen ? "tabler:x" : "tabler:menu-2"}
              className="text-white text-26"
            />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {navbarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" />
      )}
      <div
        ref={mobileMenuRef}
        className={`lg:hidden fixed top-0 right-0 h-full w-80 bg-[#0B0F19] shadow-2xl transform transition-transform duration-300 max-w-xs ${
          navbarOpen ? "translate-x-0" : "translate-x-full"
        } z-50 overflow-y-auto`}
      >
        <div className="flex items-center justify-between p-6 border-b border-white border-opacity-10">
          <Logo />
          <button
            onClick={() => setNavbarOpen(false)}
            className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg"
            aria-label="Close menu"
          >
            <Icon icon="tabler:x" className="text-white text-26" />
          </button>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex flex-col p-6 space-y-2">
          {headerData.map((item, index) => (
            <MobileHeaderLink
              key={index}
              item={item}
            />
          ))}
        </nav>

        {/* Mobile Auth Buttons */}
        <div className="p-6 space-y-3 border-t border-white border-opacity-10">
          <button
            onClick={() => {
              setIsSignInOpen(true);
              setNavbarOpen(false);
            }}
            className="w-full px-4 py-2 border border-[#04b4d4] text-[#04b4d4] rounded-lg hover:bg-[#04b4d4] hover:text-[#0B0F19] transition-all duration-300 font-medium"
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setIsSignUpOpen(true);
              setNavbarOpen(false);
            }}
            className="w-full px-4 py-2 bg-[#04b4d4] text-[#0B0F19] rounded-lg hover:bg-[#03a0bc] transition-all duration-300 font-semibold"
          >
            Get Started
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
