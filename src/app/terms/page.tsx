'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { FiArrowUpCircle } from 'react-icons/fi';

export default function TermsAndConditionsPage() {
  const [showScrollToTop, setShowScrollToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollToTop(true);
      } else {
        setShowScrollToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white py-12 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-4xl mx-auto bg-gray-800/60 backdrop-blur-md rounded-xl shadow-2xl p-8 md:p-12 border border-gray-700">
        <motion.h1
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-4xl md:text-5xl font-extrabold text-center mb-10 text-red-500 tracking-tight"
        >
          Terms and Conditions
        </motion.h1>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">1. Introduction</h2>
          <p className="mb-3 leading-relaxed text-gray-300">
            Welcome to CinemaX! These Terms and Conditions (&quot;Terms&quot;) govern your use of the CinemaX website and services. By accessing or using our services, you agree to be bound by these Terms, our Privacy Policy, and all applicable laws and regulations. If you do not agree with any part of these Terms, you must not use our services.
          </p>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">2. Acceptance of Terms</h2>
          <p className="mb-3 leading-relaxed text-gray-300">
            By creating an account, making a booking, or otherwise using any part of the CinemaX platform, you acknowledge that you have read, understood, and agree to be bound by these Terms. We reserve the right to update, change, or replace any part of these Terms by posting updates and/or changes to our website. It is your responsibility to check this page periodically for changes. Your continued use of or access to the website following the posting of any changes constitutes acceptance of those changes.
          </p>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">3. User Conduct</h2>
          <ul className="list-disc list-inside space-y-2 mb-3 leading-relaxed text-gray-300">
            <li>You agree to use CinemaX services only for lawful purposes and in a way that does not infringe the rights of, restrict, or inhibit anyone else&apos;s use and enjoyment of CinemaX.</li>
            <li>Prohibited behavior includes harassing or causing distress or inconvenience to any other user, transmitting obscene or offensive content, or disrupting the normal flow of dialogue within CinemaX.</li>
            <li>You must not misuse our site by knowingly introducing viruses, trojans, worms, logic bombs, or other material that is malicious or technologically harmful.</li>
          </ul>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">4. Bookings and Payments</h2>
          <ul className="list-disc list-inside space-y-2 mb-3 leading-relaxed text-gray-300">
            <li>All movie ticket bookings made through CinemaX are final and non-refundable, except in cases where a screening is cancelled by the cinema.</li>
            <li>Prices for our services are subject to change without notice.</li>
            <li>We accept various payment methods as indicated on our payment page. You agree to provide current, complete, and accurate purchase and account information for all purchases made at our store.</li>
            <li>In the event of a cancellation by the cinema, you will be notified, and a refund or alternative screening option will be provided according to our refund policy.</li>
          </ul>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">5. Intellectual Property</h2>
          <p className="mb-3 leading-relaxed text-gray-300">
            The content, features, and functionality of CinemaX (including but not limited to all information, software, text, displays, images, video, and audio, and the design, selection, and arrangement thereof) are owned by CinemaX, its licensors, or other providers of such material and are protected by international copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.
          </p>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">6. Disclaimers</h2>
          <p className="mb-3 leading-relaxed text-gray-300">
            CinemaX provides its services on an &quot;as is&quot; and &quot;as available&quot; basis, without any warranties of any kind, either express or implied, including, but not limited to, implied warranties of merchantability, fitness for a particular purpose, non-infringement, or course of performance.
          </p>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">7. Limitation of Liability</h2>
          <p className="mb-3 leading-relaxed text-gray-300">
            In no event shall CinemaX, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from (i) your access to or use of or inability to access or use the Service; (ii) any conduct or content of any third party on the Service; (iii) any content obtained from the Service; and (iv) unauthorized access, use, or alteration of your transmissions or content, whether based on warranty, contract, tort (including negligence), or any other legal theory, whether or not we have been informed of the possibility of such damage, and even if a remedy set forth herein is found to have failed of its essential purpose.
          </p>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">8. Governing Law</h2>
          <p className="mb-3 leading-relaxed text-gray-300">
            These Terms shall be governed and construed in accordance with the laws of the Philippines, without regard to its conflict of law provisions.
          </p>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10 p-6 bg-gray-900/40 rounded-lg border border-gray-700"
        >
          <h2 className="text-2xl font-semibold mb-4 text-red-400">9. Contact Us</h2>
          <p className="mb-3 leading-relaxed text-gray-300">
            If you have any questions about these Terms, please contact us at support@cinemax.com.
          </p>
        </motion.section>

        <div className="text-center mt-10">
          <Link href="/" className="text-red-400 hover:text-red-300 font-semibold text-lg transition-colors">
            Back to Home
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {showScrollToTop && (
          <motion.button
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ duration: 0.3 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-50 p-3 bg-red-600 rounded-full shadow-lg hover:bg-red-700 transition-colors cursor-pointer"
            title="Scroll to top"
          >
            <FiArrowUpCircle size={24} className="text-white" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
} 