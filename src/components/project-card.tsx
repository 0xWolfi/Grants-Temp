import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
export interface ProjectCardData {
  id: string;
  projectName: string;
  slug: string;
  projectDescription: string;
  status: string;
  categories: string[];
  name: string;
  country: string | null;
  teamSize: number;
  imageUrl: string | null;
}

const statusColors: Record<string, string> = {
  submitted: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  inreview: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  approved: "bg-green-500/10 text-green-500 border-green-500/20",
  active: "bg-green-500/10 text-green-500 border-green-500/20",
  completed: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
};

export function ProjectCard({ submission }: { submission: ProjectCardData }) {
  return (
    <Link href={`/dashboard/projects/${submission.slug}`}>
      <Card className="group h-full cursor-pointer border-border transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF394A] hover:shadow-[0_4px_24px_0_rgba(255,57,74,0.15)]">
        <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-3">
          {submission.imageUrl ? (
            <Image
              src={submission.imageUrl}
              alt={submission.projectName}
              width={40}
              height={40}
              unoptimized
              className="h-10 w-10 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FF394A]/10 text-sm font-medium text-[#FF394A]">
              {submission.projectName.replace(/[^\w]/g, "").charAt(0) || "?"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-medium group-hover:text-[#FF394A] transition-colors">
              {submission.projectName}
            </h3>
            {submission.categories.length > 0 && (
              <p className="text-xs text-muted-foreground truncate">
                {submission.categories.join(", ")}
              </p>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {submission.projectDescription}
          </p>
          <div className="flex items-center justify-between">
            <Badge
              variant="outline"
              className={statusColors[submission.status] ?? statusColors.submitted}
            >
              {submission.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{submission.name}</span>
            {submission.country && (
              <>
                <span>·</span>
                <span>{submission.country}</span>
              </>
            )}
            <span>·</span>
            <span>Team of {submission.teamSize}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
