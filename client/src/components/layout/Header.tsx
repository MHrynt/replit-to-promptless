import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, User } from "lucide-react";
import { Link } from "wouter";

export function Header() {
  const { user, logout, isLoggingOut } = useAuth();

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/25 transition-transform group-hover:scale-110">
            <svg 
              viewBox="0 0 24 24" 
              className="w-5 h-5 text-primary-foreground fill-current"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground">
            Habit<span className="text-primary">Bloom</span>
          </span>
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-semibold text-foreground leading-none">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-muted-foreground mt-1">Keep growing!</p>
            </div>
            <Avatar className="h-9 w-9 border border-border shadow-sm">
              <AvatarImage src={user.profileImageUrl || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {getInitials(user.firstName || user.email)}
              </AvatarFallback>
            </Avatar>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => logout()} 
              disabled={isLoggingOut}
              className="text-muted-foreground hover:text-destructive transition-colors"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
             <Button variant="ghost" asChild>
               <a href="/api/login">Login</a>
             </Button>
             <Button className="bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all" asChild>
               <a href="/api/login">Get Started</a>
             </Button>
          </div>
        )}
      </div>
    </header>
  );
}
