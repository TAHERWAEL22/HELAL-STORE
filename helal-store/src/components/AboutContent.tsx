'use client';

import { motion } from 'framer-motion';
import { Shield, Zap, Award, Cpu, Lock, TrendingUp, Heart, Users, Target, Sparkles, Code, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import Navbar from './Navbar';

export default function AboutContent() {
  return (
    <div className="min-h-screen bg-helal-primary text-helal-text">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-helal-secondary via-helal-primary to-helal-secondary opacity-50" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-block mb-6"
            >
              <div className="p-4 bg-helal-accent/10 rounded-full border-2 border-helal-accent/30">
                <Sparkles className="w-12 h-12 text-helal-accent" />
              </div>
            </motion.div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
              About <span className="text-helal-accent">Helal Store</span>
            </h1>
            <p className="text-xl md:text-2xl text-helal-muted mb-4 max-w-4xl mx-auto">
              Where Quality Meets Technology
            </p>
            <p className="text-lg text-helal-muted max-w-3xl mx-auto">
              Experience the future of online shopping - premium clothing powered by cutting-edge AI and cybersecurity
            </p>

            {/* Breadcrumb */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-center gap-2 mt-8 text-sm text-helal-muted"
            >
              <Link href="/" className="hover:text-helal-accent transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-helal-accent">About Us</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Our Mission Section */}
      <section className="py-20 bg-helal-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Our <span className="text-helal-accent">Mission</span>
              </h2>
              <p className="text-lg text-helal-muted mb-6 leading-relaxed">
                At Helal Store, we're committed to revolutionizing the online shopping experience by combining premium quality clothing with state-of-the-art technology.
              </p>
              <p className="text-lg text-helal-muted mb-6 leading-relaxed">
                We believe that fashion and technology should work together seamlessly to provide you with not just great products, but an exceptional, secure, and intelligent shopping journey.
              </p>
              <p className="text-lg text-helal-muted leading-relaxed">
                Every piece in our collection is carefully curated to meet the highest standards of quality, style, and comfort - because you deserve nothing less.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-helal-secondary p-6 rounded-xl border border-helal-accent/20 hover:border-helal-accent/50 transition-all">
                  <ShoppingBag className="w-10 h-10 text-helal-accent mb-4" />
                  <h3 className="text-2xl font-bold mb-2">500+</h3>
                  <p className="text-helal-muted">Premium Products</p>
                </div>
                <div className="bg-helal-secondary p-6 rounded-xl border border-helal-accent/20 hover:border-helal-accent/50 transition-all mt-8">
                  <Users className="w-10 h-10 text-helal-accent mb-4" />
                  <h3 className="text-2xl font-bold mb-2">1000+</h3>
                  <p className="text-helal-muted">Happy Customers</p>
                </div>
                <div className="bg-helal-secondary p-6 rounded-xl border border-helal-accent/20 hover:border-helal-accent/50 transition-all">
                  <Award className="w-10 h-10 text-helal-accent mb-4" />
                  <h3 className="text-2xl font-bold mb-2">100%</h3>
                  <p className="text-helal-muted">Quality Guaranteed</p>
                </div>
                <div className="bg-helal-secondary p-6 rounded-xl border border-helal-accent/20 hover:border-helal-accent/50 transition-all mt-8">
                  <Zap className="w-10 h-10 text-helal-accent mb-4" />
                  <h3 className="text-2xl font-bold mb-2">24/7</h3>
                  <p className="text-helal-muted">Fast Delivery</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Tech-Driven Experience Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-helal-accent/5 to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <div className="inline-block p-3 bg-helal-accent/10 rounded-full mb-4">
              <Cpu className="w-8 h-8 text-helal-accent" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Tech-Driven <span className="text-helal-accent">Experience</span>
            </h2>
            <p className="text-lg text-helal-muted max-w-3xl mx-auto">
              Built by an AI & Cybersecurity Engineer, Helal Store leverages cutting-edge technology to deliver an unparalleled shopping experience
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* AI Optimization */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="group"
            >
              <div className="bg-helal-secondary p-8 rounded-2xl border border-helal-accent/20 hover:border-helal-accent/50 transition-all h-full hover:shadow-2xl hover:shadow-helal-accent/10">
                <div className="p-4 bg-helal-accent/10 rounded-xl inline-block mb-6 group-hover:scale-110 transition-transform">
                  <Code className="w-10 h-10 text-helal-accent" />
                </div>
                <h3 className="text-2xl font-bold mb-4">AI-Powered Optimization</h3>
                <p className="text-helal-muted leading-relaxed mb-4">
                  Our platform uses advanced AI algorithms to optimize your shopping experience, from personalized recommendations to intelligent inventory management.
                </p>
                <ul className="space-y-2 text-helal-muted">
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>Smart product recommendations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>Real-time inventory tracking</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>Optimized search results</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Cybersecurity */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="group"
            >
              <div className="bg-helal-secondary p-8 rounded-2xl border border-helal-accent/20 hover:border-helal-accent/50 transition-all h-full hover:shadow-2xl hover:shadow-helal-accent/10">
                <div className="p-4 bg-helal-accent/10 rounded-xl inline-block mb-6 group-hover:scale-110 transition-transform">
                  <Lock className="w-10 h-10 text-helal-accent" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Enterprise-Grade Security</h3>
                <p className="text-helal-muted leading-relaxed mb-4">
                  Your data and transactions are protected by military-grade encryption and advanced cybersecurity protocols designed by industry experts.
                </p>
                <ul className="space-y-2 text-helal-muted">
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>End-to-end encryption</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>Secure payment processing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>Privacy-first architecture</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Performance */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="group"
            >
              <div className="bg-helal-secondary p-8 rounded-2xl border border-helal-accent/20 hover:border-helal-accent/50 transition-all h-full hover:shadow-2xl hover:shadow-helal-accent/10">
                <div className="p-4 bg-helal-accent/10 rounded-xl inline-block mb-6 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-10 h-10 text-helal-accent" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Lightning-Fast Performance</h3>
                <p className="text-helal-muted leading-relaxed mb-4">
                  Built with Next.js 14 and optimized for speed, our platform delivers instant page loads and seamless interactions.
                </p>
                <ul className="space-y-2 text-helal-muted">
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>Sub-second page loads</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>Optimized image delivery</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-helal-accent mt-1">✓</span>
                    <span>Real-time updates</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-20 bg-helal-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Our Core <span className="text-helal-accent">Values</span>
            </h2>
            <p className="text-lg text-helal-muted max-w-3xl mx-auto">
              The principles that guide everything we do
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Quality */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="group"
            >
              <div className="bg-gradient-to-br from-helal-secondary to-helal-primary p-8 rounded-2xl border border-helal-accent/20 hover:border-helal-accent transition-all h-full text-center hover:shadow-2xl hover:shadow-helal-accent/20 hover:-translate-y-2 duration-300">
                <div className="inline-block p-6 bg-helal-accent/10 rounded-full mb-6 group-hover:scale-110 transition-transform">
                  <Award className="w-12 h-12 text-helal-accent" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Quality</h3>
                <p className="text-helal-muted leading-relaxed">
                  We never compromise on quality. Every product is carefully selected and inspected to ensure it meets our rigorous standards of excellence.
                </p>
              </div>
            </motion.div>

            {/* Trust */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="group"
            >
              <div className="bg-gradient-to-br from-helal-secondary to-helal-primary p-8 rounded-2xl border border-helal-accent/20 hover:border-helal-accent transition-all h-full text-center hover:shadow-2xl hover:shadow-helal-accent/20 hover:-translate-y-2 duration-300">
                <div className="inline-block p-6 bg-helal-accent/10 rounded-full mb-6 group-hover:scale-110 transition-transform">
                  <Shield className="w-12 h-12 text-helal-accent" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Trust</h3>
                <p className="text-helal-muted leading-relaxed">
                  Your trust is our most valuable asset. We're transparent in our operations and committed to protecting your data with enterprise-grade security.
                </p>
              </div>
            </motion.div>

            {/* Speed */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="group"
            >
              <div className="bg-gradient-to-br from-helal-secondary to-helal-primary p-8 rounded-2xl border border-helal-accent/20 hover:border-helal-accent transition-all h-full text-center hover:shadow-2xl hover:shadow-helal-accent/20 hover:-translate-y-2 duration-300">
                <div className="inline-block p-6 bg-helal-accent/10 rounded-full mb-6 group-hover:scale-110 transition-transform">
                  <Zap className="w-12 h-12 text-helal-accent" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Speed</h3>
                <p className="text-helal-muted leading-relaxed">
                  Time is precious. We deliver lightning-fast performance, quick shipping, and responsive customer service to keep you moving forward.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-helal-accent/10 via-transparent to-helal-accent/10" />
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-block p-4 bg-helal-accent/10 rounded-full mb-6">
              <Heart className="w-10 h-10 text-helal-accent" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Ready to Experience the Future of Shopping?
            </h2>
            <p className="text-lg text-helal-muted mb-8 max-w-2xl mx-auto">
              Join thousands of satisfied customers who trust Helal Store for premium quality and cutting-edge technology.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/products"
                className="px-8 py-4 bg-helal-accent text-helal-primary font-bold rounded-lg hover:bg-helal-accent/90 transition-all hover:scale-105 active:scale-95 shadow-lg"
              >
                Shop Now
              </Link>
              <Link
                href="/"
                className="px-8 py-4 bg-helal-secondary text-helal-text font-bold rounded-lg hover:bg-helal-secondary/80 transition-all border border-helal-accent/30 hover:border-helal-accent"
              >
                Back to Home
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-helal-secondary border-t border-helal-accent/20 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold text-helal-accent mb-4">Helal Store</h3>
              <p className="text-helal-muted text-sm">
                Premium clothing meets cutting-edge technology.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-helal-muted text-sm">
                <li><Link href="/" className="hover:text-helal-accent transition-colors">Home</Link></li>
                <li><Link href="/products" className="hover:text-helal-accent transition-colors">Products</Link></li>
                <li><Link href="/about" className="hover:text-helal-accent transition-colors">About</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-helal-muted text-sm">
                <li><Link href="#" className="hover:text-helal-accent transition-colors">Contact Us</Link></li>
                <li><Link href="#" className="hover:text-helal-accent transition-colors">Shipping Info</Link></li>
                <li><Link href="#" className="hover:text-helal-accent transition-colors">Returns</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-helal-muted text-sm">
                <li><Link href="#" className="hover:text-helal-accent transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-helal-accent transition-colors">Terms of Service</Link></li>
                <li><Link href="/admin/login" className="hover:text-helal-accent transition-colors">Admin</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-helal-accent/20 pt-8 text-center text-helal-muted text-sm">
            <p>&copy; {new Date().getFullYear()} Helal Store. Built with AI & Cybersecurity Excellence.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
