import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 overflow-hidden">
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
                  ✨ Build better habits today
                </div>
                <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground mb-6 leading-[1.1]">
                  Master your day, <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                    design your life.
                  </span>
                </h1>
                <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                  The beautiful, minimal habit tracker that helps you focus on what matters. 
                  Track daily goals, build streaks, and celebrate small wins.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button 
                    size="lg" 
                    className="h-14 px-8 rounded-full text-lg bg-primary hover:bg-primary/90 shadow-xl shadow-primary/25 hover:scale-105 transition-all duration-300"
                    asChild
                  >
                    <a href="/api/login">Start Tracking Free</a>
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="h-14 px-8 rounded-full text-lg border-2 hover:bg-secondary/50"
                  >
                    Learn More
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
            <div className="absolute top-1/4 left-10 w-64 h-64 bg-accent/10 rounded-full blur-3xl mix-blend-multiply animate-pulse" />
            <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl mix-blend-multiply animate-pulse" style={{ animationDelay: "2s" }} />
          </div>
        </section>

        {/* Feature Grid */}
        <section className="py-24 bg-secondary/30 border-y border-border/50">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: "Simple & Focused", desc: "No clutter. Just you and your goals in a clean interface." },
                { title: "Visual Progress", desc: "See your momentum build with beautiful charts and streaks." },
                { title: "Daily Motivation", desc: "Get inspired with daily quotes and celebration moments." }
              ].map((feature, i) => (
                <div key={i} className="bg-background p-8 rounded-3xl border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="text-xl font-bold font-display mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border/50">
        <p>&copy; {new Date().getFullYear()} HabitBloom. All rights reserved.</p>
      </footer>
    </div>
  );
}
