import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle, CheckCircle2 } from "lucide-react";

interface AssessmentExpirationBadgeProps {
  expiresAt: Date | string | null;
  completedAt: Date | string | null;
  className?: string;
}

export function AssessmentExpirationBadge({ expiresAt, completedAt, className }: AssessmentExpirationBadgeProps) {
  if (!expiresAt) return null;
  if (completedAt) return null; // Don't show expiration for completed assessments

  const now = new Date();
  const expirationDate = new Date(expiresAt);
  const isExpired = now > expirationDate;
  const daysUntilExpiration = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (isExpired) {
    return (
      <Badge variant="destructive" className={className}>
        <AlertTriangle className="w-3 h-3 mr-1" />
        Expired
      </Badge>
    );
  }

  if (daysUntilExpiration <= 3) {
    return (
      <Badge variant="outline" className={`border-orange-500 text-orange-500 ${className}`}>
        <Clock className="w-3 h-3 mr-1" />
        Expires in {daysUntilExpiration}d
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className={`border-green-500 text-green-500 ${className}`}>
      <CheckCircle2 className="w-3 h-3 mr-1" />
      {daysUntilExpiration}d remaining
    </Badge>
  );
}
