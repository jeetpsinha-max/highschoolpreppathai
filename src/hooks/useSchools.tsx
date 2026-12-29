import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { School, SchoolFilters } from "@/types/school";
import { fetchAll, searchParts } from "@/lib/fetchAll";
import { 
  gradeToRank, 
  calculateOverallGrade, 
  meetsMinimumGrade,
  type GradeCategory 
} from "@/lib/grading";

/**
 * What the lists show. The per-field sources and checking notes are long and only the profile needs
 * them, so a phone doesn't download them for every school.
 */
const LIST_FIELDS =
  "id, name, type, city, state, website, admission_type, boarding, competitiveness, size, notes, academics_grade, sports_grade, arts_grade, clubs_grade, diversity_grade, college_prep_grade, campus_grade, facilities_grade, faculty_grade, dorms_grade, image_url, tuition, acceptance_rate, enrollment, founded_year, verification_status, created_at, updated_at";

export function useSchools(filters?: SchoolFilters) {
  return useQuery({
    queryKey: ["schools", filters],
    queryFn: async () => {
      const data = await fetchAll((from, to) => {
        let query = supabase
          .from("schools")
          .select(LIST_FIELDS);

        for (const part of searchParts(filters?.search ?? "")) {
          query = query.or(`name.ilike.%${part}%,city.ilike.%${part}%,state.ilike.%${part}%`);
        }

        if (filters?.states && filters.states.length > 0) {
          query = query.in("state", filters.states);
        }

        if (filters?.competitiveness && filters.competitiveness.length > 0) {
          query = query.in("competitiveness", filters.competitiveness);
        }

        if (filters?.boarding && filters.boarding !== "all") {
          query = query.eq("boarding", filters.boarding === "yes");
        }

        if (filters?.sizes && filters.sizes.length > 0) {
          query = query.in("size", filters.sizes);
        }

        return query.order("id").range(from, to);
      });

      // Client-side filtering for grades using grading utilities
      let schools = data as unknown as School[];
      
      if (filters?.minAcademicsGrade) {
        schools = schools.filter(s => meetsMinimumGrade(s.academics_grade, filters.minAcademicsGrade));
      }
      
      if (filters?.minSportsGrade) {
        schools = schools.filter(s => meetsMinimumGrade(s.sports_grade, filters.minSportsGrade));
      }
      
      if (filters?.minCampusGrade) {
        schools = schools.filter(s => meetsMinimumGrade(s.campus_grade, filters.minCampusGrade));
      }
      
      if (filters?.minDormsGrade) {
        schools = schools.filter(s => s.boarding && meetsMinimumGrade(s.dorms_grade, filters.minDormsGrade));
      }

      if (filters?.maxTuition != null) {
        schools = schools.filter(s => s.tuition != null && s.tuition <= filters.maxTuition!);
      }

      if (filters?.maxAcceptanceRate != null) {
        schools = schools.filter(s => s.acceptance_rate != null && s.acceptance_rate <= filters.maxAcceptanceRate!);
      }
      
      // Client-side sorting using grading utilities
      const sortBy = filters?.sortBy || 'name';
      const sortDesc = filters?.sortDesc ?? false;
      
      const gradeFieldMap: Record<string, keyof School> = {
        academics: 'academics_grade',
        sports: 'sports_grade',
        arts: 'arts_grade',
        clubs: 'clubs_grade',
        diversity: 'diversity_grade',
        college_prep: 'college_prep_grade',
        campus: 'campus_grade',
        facilities: 'facilities_grade',
        faculty: 'faculty_grade',
        dorms: 'dorms_grade',
      };
      
      schools.sort((a, b) => {
        let comparison = 0;
        
        if (sortBy === 'name') {
          comparison = a.name.localeCompare(b.name);
        } else if (sortBy === 'overall') {
          comparison = gradeToRank(calculateOverallGrade(a)) - gradeToRank(calculateOverallGrade(b));
        } else {
          const field = gradeFieldMap[sortBy];
          if (field) {
            comparison = gradeToRank(a[field] as string | null) - gradeToRank(b[field] as string | null);
          }
        }
        
        return sortDesc ? -comparison : comparison;
      });
      
      return schools;
    },
  });
}

export function useSchool(id: string) {
  return useQuery({
    queryKey: ["school", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("schools")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as unknown as School | null;
    },
    enabled: !!id,
  });
}

export function useSchoolsByIds(ids: string[]) {
  return useQuery({
    queryKey: ["schools", "byIds", ids],
    queryFn: async () => {
      if (!ids.length) return [];
      
      const { data, error } = await supabase
        .from("schools")
        .select("*")
        .in("id", ids);

      if (error) throw error;
      return data as unknown as School[];
    },
    enabled: ids.length > 0,
  });
}
