import { Calendar, MapPin, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  matchBadge,
  matchCountdownText,
  shouldShowMatchCountdown,
} from "@/utils/matchStatus";

interface HeroSectionProps {
  league: {
    name: string;
    logo: string;
  };
  date: string;
  venue: string;
  status: string;
}

export function HeroSection({ league, date, venue, status }: HeroSectionProps) {
  const matchDate = new Date(date);
  const timeUntilMatch = matchDate.getTime() - Date.now();
  const badge = matchBadge(status, timeUntilMatch);

  const getStatusBadge = () => {
    if (badge === "full-time") {
      return <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">Full Time</Badge>;
    }
    if (badge === "live") {
      return <Badge variant="destructive" className="bg-red-500/20 text-red-400 border-red-500/30 animate-pulse">Live</Badge>;
    }
    if (badge === "starting-soon") {
      return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">Starting Soon</Badge>;
    }
    return <Badge variant="outline">Upcoming</Badge>;
  };

  return (
    <div className="relative bg-gradient-to-br from-primary/20 via-background to-background border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="flex items-center gap-3 sm:gap-4 flex-1">
            <img 
              src={league.logo} 
              alt={league.name}
              className="h-10 w-10 sm:h-12 sm:w-12 object-contain flex-shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-foreground truncate">{league.name}</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">Match Thread</p>
            </div>
          </div>
          <div className="self-start sm:self-auto">
            {getStatusBadge()}
          </div>
        </div>

        <div className="grid gap-3 sm:gap-4 md:grid-cols-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate">
              {matchDate.toLocaleDateString('en-US', { 
                weekday: 'short',
                month: 'short', 
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span>
              {matchDate.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false 
              })}
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="truncate">{venue || 'Venue TBD'}</span>
          </div>
        </div>

        {shouldShowMatchCountdown(timeUntilMatch) && (
          <div className="mt-4 sm:mt-6 p-3 sm:p-4 rounded-lg bg-primary/10 border border-primary/20">
            <p className="text-center text-xs sm:text-sm font-medium text-primary">
              {matchCountdownText(status, timeUntilMatch)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
