import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSchools } from "@/hooks/useSchools";
import { SchoolFilters, defaultFilters, sortOptions, SortOption, usStates, competitivenessLevels, schoolTypes, schoolSizes } from "@/types/school";
import { GRADE_OPTIONS } from "@/lib/grading";
import { SchoolCard } from "@/components/SchoolCard";
import { SchoolCardSkeleton } from "@/components/SchoolCardSkeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { scoreSchoolForUser } from "@/lib/personalization";
import { dissolve } from "@/lib/motion";
import { PopNumber } from "@/components/Motion";
import {
  Search, GraduationCap, Loader2, Filter, X, BookOpen, Trophy,
  Building2, BedDouble, ArrowUpDown, ArrowUp, ArrowDown,
  DollarSign, Users, ChevronDown, MapPin
} from "lucide-react";

const PAGE_SIZE = 24;

export default function Schools() {
  const [params] = useSearchParams();
  const linked = params.get("search") ?? "";
  const [filters, setFilters] = useState<SchoolFilters>({ ...defaultFilters, search: linked });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [personalizedFirst, setPersonalizedFirst] = useState(true);
  const { data: schools, isLoading } = useSchools(filters);
  const { preferences } = useUserPreferences();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // A link like /schools?search=boston opens on that search, also when this page is already open
  useEffect(() => {
    setFilters((f) => (f.search === linked ? f : { ...f, search: linked }));
  }, [linked]);

  const handleSearch = (search: string) => {
    setFilters({ ...filters, search });
  };

  /** The letters come apart, and the search is empty at once. */
  const clearSearch = () => {
    if (searchRef.current) dissolve(searchRef.current);
    handleSearch("");
    searchRef.current?.focus();
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.states.length) count++;
    if (filters.competitiveness.length) count++;
    if (filters.boarding !== 'all') count++;
    if (filters.types.length) count++;
    if (filters.sizes.length) count++;
    if (filters.minAcademicsGrade) count++;
    if (filters.minSportsGrade) count++;
    if (filters.minCampusGrade) count++;
    if (filters.minDormsGrade) count++;
    if (filters.maxTuition != null) count++;
    if (filters.maxAcceptanceRate != null) count++;
    return count;
  }, [filters]);

  const clearAllFilters = () => setFilters(defaultFilters);

  // Quick state suggestions based on user preferences
  const suggestedStates = preferences?.target_states || [];

  // Personalized order: matched schools first, then everyone else by current sort
  const orderedSchools = useMemo(() => {
    if (!schools) return [] as typeof schools;
    if (!personalizedFirst || !preferences?.onboarding_completed) return schools;
    const scored = schools.map((s) => ({
      s,
      m: scoreSchoolForUser(s, preferences),
    }));
    scored.sort((a, b) => b.m.score - a.m.score);
    return scored.map((x) => x.s);
  }, [schools, preferences, personalizedFirst]);

  // Reset visible count whenever filters/sort change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters, personalizedFirst]);

  // Infinite scroll: load more when sentinel comes into view
  useEffect(() => {
    if (!sentinelRef.current) return;
    const el = sentinelRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((n) => n + PAGE_SIZE);
        }
      },
      { rootMargin: "400px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [orderedSchools?.length]);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      <div className="container mx-auto px-3 sm:px-4 py-4 md:py-8">
        {/* Header */}
        <div className="mb-4 md:mb-8">
          <h1 className="text-3xl font-bold md:text-5xl">Find a high school</h1>
          <p className="mt-2 text-lg text-muted-foreground" aria-live="polite">
            {isLoading ? "Loading schools" : <><PopNumber value={(schools?.length ?? 0).toLocaleString()} /> {schools?.length === 1 ? "school" : "schools"} to compare</>}
          </p>
        </div>

        {/* Search and Core Filters */}
        <div className="space-y-4 mb-8">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                ref={searchRef}
                type="search"
                aria-label="Search by school, city or state"
                placeholder="School, city or state"
                className="h-12 pl-10 pr-12 [&::-webkit-search-cancel-button]:hidden"
                value={filters.search}
                onChange={(e) => handleSearch(e.target.value)}
              />
              {filters.search && (
                <Button variant="ghost" size="icon" aria-label="Clear the search" className="absolute right-0.5 top-0.5 h-11 w-11" onClick={clearSearch}>
                  <X aria-hidden="true" />
                </Button>
              )}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <Select
                value={filters.sortBy}
                onValueChange={(value) => setFilters({ ...filters, sortBy: value as SortOption })}
              >
                <SelectTrigger className="h-12 flex-1 md:w-[170px] md:flex-none" aria-label="Sort by">
                  <ArrowUpDown className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12 shrink-0"
                aria-label={filters.sortDesc ? "Sorted high to low. Switch to low to high" : "Sorted low to high. Switch to high to low"}
                onClick={() => setFilters({ ...filters, sortDesc: !filters.sortDesc })}
              >
                {filters.sortDesc ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Quick State Tags from user preferences */}
          {suggestedStates.length > 0 && !filters.states.length && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Your states:</span>
              {suggestedStates.map((st: string) => (
                <Button
                  key={st}
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters({ ...filters, states: [st] })}
                >
                  {st}
                </Button>
              ))}
            </div>
          )}

          {/* Filter Bar - scrollable on mobile */}
          <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4 lg:flex lg:flex-wrap">
            {/* Grade Filters */}

            <div className="lg:w-40">
              <label htmlFor="min-academics" className="mb-1 block text-sm font-medium">Academics</label>
              <Select
                value={filters.minAcademicsGrade || "any"}
                onValueChange={(value) => setFilters({ ...filters, minAcademicsGrade: value === "any" ? "" : value })}
              >
                <SelectTrigger id="min-academics">
                  <SelectValue placeholder="Academics" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any grade</SelectItem>
                  {GRADE_OPTIONS.map((grade) => (
                    <SelectItem key={grade} value={grade}>{grade} or better</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:w-40">
              <label htmlFor="min-sports" className="mb-1 block text-sm font-medium">Sports</label>
              <Select
                value={filters.minSportsGrade || "any"}
                onValueChange={(value) => setFilters({ ...filters, minSportsGrade: value === "any" ? "" : value })}
              >
                <SelectTrigger id="min-sports">
                  <SelectValue placeholder="Sports" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any grade</SelectItem>
                  {GRADE_OPTIONS.map((grade) => (
                    <SelectItem key={grade} value={grade}>{grade} or better</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:w-40">
              <label htmlFor="min-campus" className="mb-1 block text-sm font-medium">Campus</label>
              <Select
                value={filters.minCampusGrade || "any"}
                onValueChange={(value) => setFilters({ ...filters, minCampusGrade: value === "any" ? "" : value })}
              >
                <SelectTrigger id="min-campus">
                  <SelectValue placeholder="Campus" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any grade</SelectItem>
                  {GRADE_OPTIONS.map((grade) => (
                    <SelectItem key={grade} value={grade}>{grade} or better</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:w-40">
              <label htmlFor="min-dorms" className="mb-1 block text-sm font-medium">Dorms</label>
              <Select
                value={filters.minDormsGrade || "any"}
                onValueChange={(value) => setFilters({ ...filters, minDormsGrade: value === "any" ? "" : value })}
              >
                <SelectTrigger id="min-dorms">
                  <SelectValue placeholder="Dorms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any grade</SelectItem>
                  {GRADE_OPTIONS.map((grade) => (
                    <SelectItem key={grade} value={grade}>{grade} or better</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              variant={showAdvanced ? "secondary" : "outline"}
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              <Filter />
              More filters
              {activeFilterCount > 0 && (
                <Badge variant="default" className="flex h-5 min-w-5 items-center justify-center px-1">
                  {activeFilterCount}
                </Badge>
              )}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
            </Button>

            {activeFilterCount > 0 && (
              <Button variant="ghost" onClick={clearAllFilters}>
                <X />
                Clear all
              </Button>
            )}
          </div>

          {/* Advanced Filters */}
          {showAdvanced && (
            <Card className="animate-in slide-in-from-top-2 duration-200">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* State filter */}
                  <div>
                    <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
                      <MapPin className="h-3.5 w-3.5" /> State
                    </label>
                    <Select
                      value={filters.states[0] || "all"}
                      onValueChange={(v) => setFilters({ ...filters, states: v === "all" ? [] : [v] })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All States" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All States</SelectItem>
                        {usStates.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Competitiveness */}
                  <div>
                    <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
                      <GraduationCap className="h-3.5 w-3.5" /> Selectivity
                    </label>
                    <Select
                      value={filters.competitiveness[0] || "all"}
                      onValueChange={(v) => setFilters({ ...filters, competitiveness: v === "all" ? [] : [v] })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Any</SelectItem>
                        {competitivenessLevels.map((l) => (
                          <SelectItem key={l} value={l}>{l}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Boarding */}
                  <div>
                    <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
                      <BedDouble className="h-3.5 w-3.5" /> Boarding
                    </label>
                    <Select
                      value={filters.boarding}
                      onValueChange={(v: 'all' | 'yes' | 'no') => setFilters({ ...filters, boarding: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="yes">Boarding Only</SelectItem>
                        <SelectItem value="no">Day Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Tuition */}
                  <div>
                    <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
                      <DollarSign className="h-3.5 w-3.5" /> Max Tuition
                    </label>
                    <Select
                      value={filters.maxTuition?.toString() || "any"}
                      onValueChange={(v) => setFilters({ ...filters, maxTuition: v === "any" ? null : parseInt(v) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="0">Free (Public)</SelectItem>
                        <SelectItem value="20000">Under $20k</SelectItem>
                        <SelectItem value="35000">Under $35k</SelectItem>
                        <SelectItem value="50000">Under $50k</SelectItem>
                        <SelectItem value="65000">Under $65k</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Acceptance Rate */}
                  <div>
                    <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
                      <Users className="h-3.5 w-3.5" /> Max Acceptance Rate
                    </label>
                    <Select
                      value={filters.maxAcceptanceRate?.toString() || "any"}
                      onValueChange={(v) => setFilters({ ...filters, maxAcceptanceRate: v === "any" ? null : parseInt(v) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="10">Under 10% (Very Selective)</SelectItem>
                        <SelectItem value="20">Under 20%</SelectItem>
                        <SelectItem value="35">Under 35%</SelectItem>
                        <SelectItem value="50">Under 50%</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* School Size */}
                  <div>
                    <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
                      <Users className="h-3.5 w-3.5" /> Size
                    </label>
                    <Select
                      value={filters.sizes[0] || "all"}
                      onValueChange={(v) => setFilters({ ...filters, sizes: v === "all" ? [] : [v] })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Any</SelectItem>
                        {schoolSizes.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Active filter tags */}
        {filters.states.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {filters.states.map((st) => (
              <Button
                key={st}
                variant="outline"
                size="sm"
                aria-label={`Remove the ${st} filter`}
                onClick={() => setFilters({ ...filters, states: filters.states.filter(s => s !== st) })}
              >
                {st}
                <X aria-hidden="true" />
              </Button>
            ))}
          </div>
        )}

        {/* Personalization toggle */}
        {preferences?.onboarding_completed && schools && schools.length > 0 && (
          <div className="flex items-center justify-between mb-4 px-1">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-medium text-foreground">{Math.min(visibleCount, orderedSchools.length)}</span>
              {' '}of {orderedSchools.length.toLocaleString()}
            </p>
            <Button
              variant={personalizedFirst ? "secondary" : "outline"}
              size="sm"
              aria-pressed={personalizedFirst}
              onClick={() => setPersonalizedFirst((v) => !v)}
            >
              {personalizedFirst ? "Best fit first" : "Default order"}
            </Button>
          </div>
        )}

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SchoolCardSkeleton key={i} />
            ))}
          </div>
        ) : orderedSchools.length === 0 ? (
          <div className="text-center py-20">
            <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="mb-2 text-2xl font-bold">No schools found</h2>
            <p className="text-muted-foreground mb-4">Check the spelling, or take off a filter.</p>
            {activeFilterCount > 0 && (
              <Button variant="outline" onClick={clearAllFilters}>
                <X className="h-4 w-4 mr-1" /> Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {orderedSchools.slice(0, visibleCount).map((school) => (
                <SchoolCard key={school.id} school={school} />
              ))}
            </div>
            {/* Sentinel for infinite scroll */}
            {visibleCount < orderedSchools.length && (
              <div ref={sentinelRef} className="flex items-center justify-center py-10">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
