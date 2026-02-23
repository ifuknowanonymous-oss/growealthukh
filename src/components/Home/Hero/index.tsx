"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { getImagePrefix } from "@/utils/utils";
import { useState } from "react";
import AuthModal from "@/components/Auth/AuthModal";

const Hero = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <section className="relative md:pt-40 md:pb-28 py-20 overflow-hidden">
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div className="grid grid-cols-12 items-center gap-10">

          {/* LEFT CONTENT */}
          <motion.div
            initial={{ x: "-50px", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 col-span-12"
          >
            <h1 className="font-medium text-3xl sm:text-4xl md:text-5xl lg:text-7xl text-white mb-4 sm:mb-6">
            Grow Your Wealth <br />
              <span className="text-primary">With Confidence</span>
            </h1>

            <p className="text-gray-300 text-base sm:text-lg mb-6 sm:mb-10 max-w-xl">
            Smart investment strategies, disciplined execution, and long-term
            financial growth — built for serious investors.
            </p>
            <div className="flex flex-wrap gap-3 sm:gap-6">
              <button
                onClick={() => setShowAuthModal(true)}
                className="min-h-[48px] bg-primary text-darkmode px-6 sm:px-8 py-3 rounded-lg text-base sm:text-lg font-medium hover:bg-transparent hover:text-primary border border-primary transition touch-manipulation"
              >
                Start Investing
              </button>
              <Link
                href="#upgrade"
                className="min-h-[48px] inline-flex items-center justify-center border border-primary text-primary px-6 sm:px-8 py-3 rounded-lg text-base sm:text-lg font-medium hover:bg-primary hover:text-darkmode transition touch-manipulation"
              >
                View Plans
              </Link>
            </div>
          </motion.div>

          {/* RIGHT IMAGE */}
          <motion.div
            initial={{ x: "50px", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 col-span-12 hidden lg:block"
          >
            <Image
              src={`${getImagePrefix()}images/hero/banner-image.png`}
              alt="Investment Dashboard"
              width={900}
              height={700}
              className="mx-auto"
            />
          </motion.div>
        </div>
      </div>
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </section>
  );
};

export default Hero;
