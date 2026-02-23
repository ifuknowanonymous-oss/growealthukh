"use client";

import Image from "next/image";
import { portfolioData } from "@/app/api/data";
import { motion } from "framer-motion";
import { getImagePrefix } from "@/utils/utils";

const Portfolio = () => {
  return (
    <section className="md:pt-48 sm:pt-28 pt-16 relative" id="portfolio">
      <div className="container mx-auto lg:max-w-screen-xl px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 items-center gap-16">

          {/* Image Side */}
          <motion.div
            whileInView={{ opacity: 1, x: 0 }}
            initial={{ opacity: 0, x: -80 }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="absolute -inset-6 bg-gradient-to-tr from-primary/20 to-purple-500/10 blur-3xl rounded-3xl" />
            <Image
              src={`${getImagePrefix()}images/portfolio/img-portfolio.png`}
              alt="Investment Portfolio Dashboard"
              width={780}
              height={700}
              className="relative z-10"
            />
          </motion.div>

          {/* Content Side */}
          <motion.div
            whileInView={{ opacity: 1, x: 0 }}
            initial={{ opacity: 0, x: 80 }}
            transition={{ duration: 0.7 }}
          >
            <p className="sm:text-20 text-16 uppercase tracking-widest text-primary mb-4">
              Smart Investment Portfolio
            </p>

            <h2 className="text-white sm:text-44 text-30 mb-6 font-semibold leading-tight">
              Build and manage your digital assets with{" "}
              <span className="text-primary">precision & control</span>
            </h2>

            <p className="text-muted text-opacity-70 text-18 mb-10 max-w-lg">
              Track performance, monitor active investments, and optimize your
              financial growth through an intelligent and automated portfolio
              system designed for serious investors.
            </p>

            {/* Feature Cards */}
            <div className="space-y-6">
              {portfolioData.map((item, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className="flex items-center gap-5 bg-[#0B0F19] p-5 rounded-2xl border border-white/5 hover:border-primary/40 transition-all"
                >
                  <div className="bg-primary/20 p-4 rounded-xl">
                    <Image
                      src={`${getImagePrefix()}${item.image}`}
                      alt={item.title}
                      width={32}
                      height={32}
                    />
                  </div>

                  <h4 className="text-white sm:text-22 text-18 font-medium">
                    {item.title}
                  </h4>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
