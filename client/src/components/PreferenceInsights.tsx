import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, MapPin, Briefcase, Building2 } from "lucide-react";

/**
 * PreferenceInsights Component
 * Shows candidates their learned preferences and personalized matching weights
 */
export default function PreferenceInsights() {
  const { data, isLoading } = trpc.matching.getMyPreferences.useQuery();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <CardTitle>AI-Learned Preferences</CardTitle>
          </div>
          <CardDescription>Loading your personalized job preferences...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!data || !data.preferences) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <CardTitle>AI-Learned Preferences</CardTitle>
          </div>
          <CardDescription>
            We'll learn your preferences as you interact with job recommendations via email
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">
            Click on jobs in your weekly digest emails, and our AI will automatically learn which types of positions you prefer.
            We'll then personalize future recommendations based on your behavior.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { preferences, weights } = data;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600" />
          <CardTitle>AI-Learned Preferences</CardTitle>
        </div>
        <CardDescription>
          Personalized insights based on your email click behavior
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Matching Weights */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-gray-900">Personalized Matching Weights</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Skills Match</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${weights.skills * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 w-12 text-right">
                  {(weights.skills * 100).toFixed(0)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Experience Match</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-600 rounded-full"
                    style={{ width: `${weights.experience * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 w-12 text-right">
                  {(weights.experience * 100).toFixed(0)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Education Match</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full"
                    style={{ width: `${weights.education * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 w-12 text-right">
                  {(weights.education * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            These weights are automatically adjusted based on which jobs you click in emails
          </p>
        </div>

        {/* Preferred Departments */}
        {preferences.preferredDepartments && preferences.preferredDepartments.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-900">Preferred Departments</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {preferences.preferredDepartments.slice(0, 5).map((dept) => (
                <Badge key={dept} variant="secondary" className="bg-blue-50 text-blue-700">
                  {dept}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Preferred Locations */}
        {preferences.preferredLocations && preferences.preferredLocations.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-green-600" />
              <h3 className="text-sm font-semibold text-gray-900">Preferred Locations</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {preferences.preferredLocations.slice(0, 5).map((loc) => (
                <Badge key={loc} variant="secondary" className="bg-green-50 text-green-700">
                  {loc}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Preferred Employment Types */}
        {preferences.preferredEmploymentTypes && preferences.preferredEmploymentTypes.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="h-4 w-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-gray-900">Preferred Employment Types</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {preferences.preferredEmploymentTypes.map((type) => (
                <Badge key={type} variant="secondary" className="bg-purple-50 text-purple-700 capitalize">
                  {type.replace('-', ' ')}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            💡 <strong>How it works:</strong> Our AI analyzes which jobs you click in weekly digest emails to learn your preferences.
            Future recommendations are automatically personalized based on your behavior, with preference boosts applied to matching jobs.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
