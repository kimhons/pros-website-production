import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Star,
  Download,
  Search,
  Filter,
  TrendingUp,
  Award,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export default function TemplateMarketplace() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [industry, setIndustry] = useState("");
  const [sortBy, setSortBy] = useState<"popular" | "recent" | "rating">("popular");
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");

  const { data: templates, isLoading } = trpc.marketplace.getTemplates.useQuery({
    search: search || undefined,
    category: category || undefined,
    industry: industry || undefined,
    sortBy,
  });

  const { data: featured } = trpc.marketplace.getFeaturedTemplates.useQuery();

  const importMutation = trpc.marketplace.importTemplate.useMutation({
    onSuccess: () => {
      toast.success("Template imported successfully!");
      setShowPreview(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const rateMutation = trpc.marketplace.rateTemplate.useMutation({
    onSuccess: () => {
      toast.success("Rating submitted successfully!");
      setShowRating(false);
      setRating(5);
      setReview("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { data: hasImported } = trpc.marketplace.hasImported.useQuery(
    { sharedTemplateId: selectedTemplate?.id || 0 },
    { enabled: !!selectedTemplate }
  );

  const { data: myRating } = trpc.marketplace.getMyRating.useQuery(
    { sharedTemplateId: selectedTemplate?.id || 0 },
    { enabled: !!selectedTemplate }
  );

  const handleImport = (templateId: number) => {
    importMutation.mutate({ sharedTemplateId: templateId });
  };

  const handleRateTemplate = () => {
    if (!selectedTemplate) return;
    rateMutation.mutate({
      sharedTemplateId: selectedTemplate.id,
      rating,
      review: review || undefined,
    });
  };

  const handlePreview = (template: any) => {
    setSelectedTemplate(template);
    setShowPreview(true);
  };

  const categories = [
    "Engineering",
    "Healthcare",
    "Sales",
    "Marketing",
    "Finance",
    "Operations",
    "Customer Service",
    "Technology",
  ];

  const industries = [
    "Technology",
    "Healthcare",
    "Finance",
    "Manufacturing",
    "Retail",
    "Education",
    "Government",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Template Marketplace
          </h1>
          <p className="text-gray-600">
            Discover and import proven evaluation frameworks from the community
          </p>
        </div>

        {/* Featured Templates */}
        {featured && featured.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Award className="h-5 w-5 text-yellow-600" />
              <h2 className="text-2xl font-bold">Featured Templates</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featured.map((template) => (
                <Card
                  key={template.id}
                  className="p-4 hover:shadow-lg transition-shadow cursor-pointer border-2 border-yellow-200"
                  onClick={() => handlePreview(template)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">{template.name}</h3>
                      <Badge variant="secondary" className="mt-1">
                        {template.category}
                      </Badge>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                      <Award className="h-3 w-3 mr-1" />
                      Featured
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {template.description || "No description available"}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        {Number(template.averageRating).toFixed(1)} ({template.ratingCount})
                      </span>
                      <span className="flex items-center gap-1">
                        <Download className="h-4 w-4 text-gray-500" />
                        {template.importCount}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <Card className="p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5" />
            <h3 className="font-semibold">Filters</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search templates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="">All Industries</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="popular">Most Popular</option>
              <option value="recent">Most Recent</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
          {(search || category || industry) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setCategory("");
                setIndustry("");
              }}
              className="mt-3"
            >
              Clear Filters
            </Button>
          )}
        </Card>

        {/* Templates Grid */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">All Templates</h2>
          {templates && (
            <span className="text-gray-600">
              {templates.length} template{templates.length !== 1 ? "s" : ""} found
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
                <div className="h-12 bg-gray-200 rounded mb-3"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </Card>
            ))}
          </div>
        ) : templates && templates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card
                key={template.id}
                className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handlePreview(template)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{template.name}</h3>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="secondary">{template.category}</Badge>
                      {template.industry && (
                        <Badge variant="outline">{template.industry}</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {template.description || "No description available"}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      {Number(template.averageRating).toFixed(1)} ({template.ratingCount})
                    </span>
                    <span className="flex items-center gap-1 text-gray-600">
                      <Download className="h-4 w-4" />
                      {template.importCount}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No templates found</h3>
            <p className="text-gray-600">
              Try adjusting your filters or search query
            </p>
          </Card>
        )}

        {/* Preview Dialog */}
        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {selectedTemplate && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl">{selectedTemplate.name}</DialogTitle>
                  <DialogDescription>
                    <div className="flex gap-2 mt-2">
                      <Badge>{selectedTemplate.category}</Badge>
                      {selectedTemplate.industry && (
                        <Badge variant="outline">{selectedTemplate.industry}</Badge>
                      )}
                    </div>
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                  {/* Description */}
                  <div>
                    <h4 className="font-semibold mb-2">Description</h4>
                    <p className="text-gray-600">
                      {selectedTemplate.description || "No description available"}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">Rating</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {Number(selectedTemplate.averageRating).toFixed(1)}
                      </p>
                      <p className="text-sm text-gray-600">
                        {selectedTemplate.ratingCount} review{selectedTemplate.ratingCount !== 1 ? "s" : ""}
                      </p>
                    </Card>
                    <Card className="p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Download className="h-5 w-5 text-blue-600" />
                        <span className="font-semibold">Imports</span>
                      </div>
                      <p className="text-2xl font-bold">{selectedTemplate.importCount}</p>
                      <p className="text-sm text-gray-600">times imported</p>
                    </Card>
                  </div>

                  {/* Criteria */}
                  <div>
                    <h4 className="font-semibold mb-3">Evaluation Criteria</h4>
                    <div className="space-y-2">
                      {JSON.parse(selectedTemplate.criteria).map((criterion: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{criterion.name}</p>
                            {criterion.description && (
                              <p className="text-sm text-gray-600">{criterion.description}</p>
                            )}
                          </div>
                          <Badge variant="secondary">{criterion.weight}%</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4 border-t">
                    {!hasImported ? (
                      <Button
                        onClick={() => handleImport(selectedTemplate.id)}
                        disabled={importMutation.isPending}
                        className="flex-1"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        {importMutation.isPending ? "Importing..." : "Import Template"}
                      </Button>
                    ) : (
                      <div className="flex-1 flex items-center justify-center gap-2 text-green-600 font-medium">
                        <CheckCircle2 className="h-5 w-5" />
                        Already Imported
                      </div>
                    )}
                    {!myRating && (
                      <Button variant="outline" onClick={() => setShowRating(true)}>
                        <Star className="h-4 w-4 mr-2" />
                        Rate
                      </Button>
                    )}
                    {myRating && (
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        Your rating: {myRating.rating}/5
                      </div>
                    )}
                    <Button variant="outline" onClick={() => setShowPreview(false)}>
                      Close
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Rating Dialog */}
        <Dialog open={showRating} onOpenChange={setShowRating}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rate This Template</DialogTitle>
              <DialogDescription>
                Share your experience to help others find the best templates
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="review" className="text-sm font-medium mb-2 block">
                  Review (Optional)
                </label>
                <textarea
                  id="review"
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Share your thoughts about this template..."
                  className="w-full px-3 py-2 border rounded-md min-h-[100px]"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowRating(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleRateTemplate} disabled={rateMutation.isPending} className="flex-1">
                {rateMutation.isPending ? "Submitting..." : "Submit Rating"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
