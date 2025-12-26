import { motion } from 'framer-motion';
import { ArrowRight, Rocket, Shield, Users, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import AnimatedButton from '@/components/AnimatedButton';
import CampaignCard from '@/components/CampaignCard';
import HeroScene from '@/three/HeroScene';
import { campaignAPI } from '@/services/api';

export default function Home() {
  const [featuredCampaigns, setFeaturedCampaigns] = useState<any[]>([]);

  useEffect(() => {
    async function fetchCampaigns() {
      try {
        const response = await campaignAPI.getApproved();
        setFeaturedCampaigns((response.data.campaigns || []).slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch campaigns:', error);
      }
    }
    fetchCampaigns();
  }, []);

  const stats = [
    { label: 'Projects Funded', value: '12,000+' },
    { label: 'Total Raised', value: '$280M+' },
    { label: 'Happy Backers', value: '2.5M+' },
    { label: 'Success Rate', value: '85%' },
  ];

  const features = [
    {
      icon: Rocket,
      title: 'Launch Your Dream',
      description: 'Turn your creative ideas into reality with support from a global community of backers.',
    },
    {
      icon: Shield,
      title: 'Secure & Transparent',
      description: 'Every transaction is protected. Track where your money goes with full transparency.',
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Connect with like-minded creators and supporters who believe in your vision.',
    },
    {
      icon: TrendingUp,
      title: 'Growth Support',
      description: 'Access resources, mentorship, and tools to help your campaign succeed.',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <HeroScene />

        <div className="container mx-auto px-4 pt-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6"
            >
              🚀 The Future of Crowdfunding is Here
            </motion.span>

            <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight mb-6">
              Bring Your{' '}
              <span className="text-gradient">Creative Ideas</span>{' '}
              to Life
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Join thousands of creators and backers who are changing the world,
              one project at a time. Fund dreams, discover innovations, and be part
              of something extraordinary.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link to="/campaigns">
                <AnimatedButton variant="cta" size="lg">
                  Explore Projects
                  <ArrowRight className="h-5 w-5" />
                </AnimatedButton>
              </Link>
              <Link to="/campaigns/create">
                <AnimatedButton variant="outline" size="lg">
                  Start a Campaign
                </AnimatedButton>
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="text-center"
              >
                <p className="font-display text-3xl md:text-4xl font-bold text-primary">
                  {stat.value}
                </p>
                <p className="text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-primary/50 flex justify-center pt-2"
          >
            <motion.div className="w-1 h-2 rounded-full bg-primary" />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Why Choose FundFlow?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We provide everything you need to launch, manage, and succeed with your crowdfunding campaign.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-card border border-border card-hover"
              >
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Campaigns */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between mb-12"
          >
            <div>
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
                Featured Campaigns
              </h2>
              <p className="text-muted-foreground max-w-xl">
                Discover innovative projects from creators around the world.
                Back the ones that inspire you.
              </p>
            </div>
            <Link to="/campaigns" className="mt-4 md:mt-0">
              <AnimatedButton variant="outline">
                View All Campaigns
                <ArrowRight className="h-4 w-4" />
              </AnimatedButton>
            </Link>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCampaigns.map((campaign, index) => (
              <CampaignCard key={campaign._id} campaign={campaign} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5" />
        <div className="container mx-auto px-4 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Whether you're a creator with a vision or a backer looking to support
              amazing projects, FundFlow is your platform for making dreams come true.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup">
                <AnimatedButton variant="cta" size="lg">
                  Create Account
                  <ArrowRight className="h-5 w-5" />
                </AnimatedButton>
              </Link>
              <Link to="/campaigns">
                <AnimatedButton variant="outline" size="lg">
                  Browse Projects
                </AnimatedButton>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <img
                src="/logo.png"
                alt="FundFlow"
                className="h-8 w-8 rounded-lg bg-primary object-contain"
              />
              <span className="font-display text-xl font-bold">
                Fund<span className="text-primary">Flow</span>
              </span>
            </div>
            <p className="text-muted-foreground text-sm">
              2024 FundFlow. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
                Terms
              </Link>
              <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
                Privacy
              </Link>
              <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
