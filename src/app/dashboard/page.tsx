import { prisma } from "@/lib/prisma";
import { ProjectCard } from "@/components/project-card";
import { Pagination } from "@/components/pagination";
import { SearchFilters } from "@/components/search-filters";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const PER_PAGE = 30;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; category?: string }>;
}) {
  const { page, q, category } = await searchParams;
  const currentPage = Math.max(1, parseInt(page ?? "1", 10) || 1);

  // Build where clause
  const where: Prisma.SubmissionWhereInput = {};

  if (q) {
    where.projectName = { contains: q, mode: "insensitive" };
  }

  if (category) {
    where.categories = { has: category };
  }

  // Get all unique categories for filter bar
  const allSubmissions = await prisma.submission.findMany({
    select: { categories: true },
  });
  const categorySet = new Set<string>();
  for (const s of allSubmissions) {
    for (const cat of s.categories) {
      if (cat) categorySet.add(cat);
    }
  }
  const allCategories = Array.from(categorySet).sort();

  // Query with filters
  const [submissions, totalCount] = await Promise.all([
    prisma.submission.findMany({
      where,
      select: {
        id: true,
        projectName: true,
        slug: true,
        projectDescription: true,
        status: true,
        categories: true,
        name: true,
        country: true,
        teamSize: true,
        imageUrl: true,
        originalCreatedAt: true,
        createdAt: true,
      },
      orderBy: [
        { originalCreatedAt: { sort: "desc", nulls: "last" } },
        { createdAt: "desc" },
      ],
      skip: (currentPage - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    prisma.submission.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / PER_PAGE);

  // Build pagination base URL with filters preserved
  const filterParams = new URLSearchParams();
  if (q) filterParams.set("q", q);
  if (category) filterParams.set("category", category);
  const baseUrl = `/dashboard${filterParams.toString() ? `?${filterParams.toString()}&` : "?"}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium text-[#FF394A]">Projects</h1>

      <SearchFilters categories={allCategories} totalCount={totalCount} />

      {submissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
          <p className="text-sm text-muted-foreground">
            {q || category ? "No projects match your filters." : "No submissions yet."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {submissions.map((submission) => (
            <ProjectCard key={submission.id} submission={submission} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          perPage={PER_PAGE}
          baseUrl={baseUrl}
        />
      )}
    </div>
  );
}
