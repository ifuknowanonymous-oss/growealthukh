"use client";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { getImagePrefix } from "@/utils/utils";

const Work = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  const leftAnimation = {
    initial: { y: 80, opacity: 0 },
    animate: inView ? { y: 0, opacity: 1 } : {},
    transition: { duration: 0.6 },
  };

  const rightAnimation = {
    initial: { y: -80, opacity: 0 },
    animate: inView ? { y: 0, opacity: 1 } : {},
    transition: { duration: 0.6 },
  };

  const steps = [
    {
      icon: "/images/icons/icon-consulting.svg",
      title: "Create Account",
      text: "Sign up in minutes using email and start your investment journey.",
    },
    {
      icon: "/images/icons/icon-blockchain.svg",
      title: "Choose Investment Plan",
      text: "Select a fixed-profit plan based on your budget and duration.",
    },
    {
      icon: "/images/icons/icon-Services.svg",
      title: "We Trade & Manage",
      text: "Our professional team manages trading and risk for you.",
    },
    {
      icon: "/images/icons/icon-Services.svg",
      title: "Earn Profit",
      text: "Receive profits on daily, weekly, or monthly basis — your choice.",
    },
  ];

  return (
    <section className="md:pt-28" id="how-it-works">
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div ref={ref} className="grid grid-cols-12 items-center gap-10">

          {/* LEFT CONTENT */}
          <motion.div
            {...leftAnimation}
            className="lg:col-span-7 col-span-12"
          >
            <p className="sm:text-28 text-18 text-white mb-2">
              How <span className="text-primary">It Works</span>
            </p>

            <h2 className="sm:text-40 text-30 text-white font-medium mb-10">
              Simple, Transparent & Profitable Investment Process
            </h2>

            <div className="grid md:grid-cols-2 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="flex gap-5">
                  <div className="px-5 py-5 bg-light_grey bg-opacity-30 rounded-full">
                    <Image
                      src={`${getImagePrefix()}${step.icon}`}
                      alt={step.title}
                      width={40}
                      height={40}
                    />
                  </div>
                  <div>
                    <h4 className="text-22 text-white mb-1">
                      {step.title}
                    </h4>
                    <p className="text-muted text-16">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* RIGHT IMAGE */}
          <motion.div
            {...rightAnimation}
            className="lg:col-span-5 col-span-12 flex justify-center"
          >
            <Image
              src={`${getImagePrefix()}images/work/img-work-with-us.png`}
              alt="Investment process"
              width={600}
              height={420}
              className="lg:w-full"
            />
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default Work;
