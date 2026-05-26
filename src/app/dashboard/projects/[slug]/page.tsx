import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { sanitizeUrl } from "@/lib/url";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  ExternalLink,
  Globe,
  Code,
  MapPin,
  Users,
  Mail,
  Send,
  Link2,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export const dynamic = "force-dynamic";

interface TeamMember {
  name: string;
  email?: string;
  role?: string;
  github?: string;
  x?: string;
  linkedIn?: string;
}

interface OtherLink {
  label?: string;
  url?: string;
  linkType?: string;
}

const statusColors: Record<string, string> = {
  submitted: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  inreview: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  approved: "bg-green-500/10 text-green-500 border-green-500/20",
  active: "bg-green-500/10 text-green-500 border-green-500/20",
  completed: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
};

const linkClass =
  "inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:border-[#FF394A] hover:text-[#FF394A]";

function SafeLink({ href, children }: { href: string | null | undefined; children: React.ReactNode }) {
  const safe = sanitizeUrl(href);
  if (!safe) return null;
  return (
    <a href={safe} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {children}
    </a>
  );
}

function SafeMemberLink({ href, label }: { href: string | null | undefined; label: string }) {
  const safe = sanitizeUrl(href);
  if (!safe) return null;
  return (
    <a
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs text-muted-foreground hover:text-[#FF394A] transition-colors"
    >
      {label}
    </a>
  );
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const submission = await prisma.submission.findUnique({
    where: { slug },
    omit: { rawData: true },
  });

  if (!submission) notFound();

  const teamMembers = (submission.teamMembers ?? []) as unknown as TeamMember[];
  const otherLinks = (submission.otherLinks ?? []) as unknown as OtherLink[];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-[#FF394A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to projects
      </Link>

      {/* Header */}
      <div className="flex items-start gap-4">
        {submission.imageUrl ? (
          <Image
            src={submission.imageUrl}
            alt={submission.projectName}
            width={64}
            height={64}
            unoptimized
            className="h-16 w-16 rounded-2xl object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF394A]/10 text-xl font-medium text-[#FF394A]">
            {submission.projectName.replace(/[^\w]/g, "").charAt(0) || "?"}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-medium">{submission.projectName}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={statusColors[submission.status] ?? statusColors.submitted}
            >
              {submission.status}
            </Badge>
            {submission.categories.map((cat: string) => (
              <Badge key={cat} variant="secondary">
                {cat}
              </Badge>
            ))}
          </div>
          {submission.originalCreatedAt && (
            <p className="mt-1 text-xs text-muted-foreground">
              Submitted {submission.originalCreatedAt.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          )}
        </div>
      </div>

      <Separator />

      {/* Description */}
      <div className="space-y-2">
        <h2 className="text-lg font-medium text-[#FF394A]">About</h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {submission.projectDescription}
        </p>
      </div>

      {/* Core Problems */}
      {submission.coreProblemsSolved && (
        <div className="space-y-2">
          <h2 className="text-lg font-medium text-[#FF394A]">Core Problems Solved</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {submission.coreProblemsSolved}
          </p>
        </div>
      )}

      {/* Links */}
      {(submission.projectLink || submission.websiteLink || otherLinks.length > 0) && (
        <div className="space-y-2">
          <h2 className="text-lg font-medium text-[#FF394A]">Links</h2>
          <div className="flex flex-wrap gap-2">
            <SafeLink href={submission.projectLink}>
              <Code className="h-3.5 w-3.5" /> Project
              <ExternalLink className="h-3 w-3" />
            </SafeLink>
            <SafeLink href={submission.websiteLink}>
              <Globe className="h-3.5 w-3.5" /> Website
              <ExternalLink className="h-3 w-3" />
            </SafeLink>
            {otherLinks.map((link: OtherLink, i: number) => {
              const url = link.url || (typeof link === "string" ? (link as string) : null);
              return (
                <SafeLink key={i} href={url}>
                  <Link2 className="h-3.5 w-3.5" />
                  {link.label || link.linkType || "Link"}
                  <ExternalLink className="h-3 w-3" />
                </SafeLink>
              );
            })}
          </div>
        </div>
      )}

      {/* Applicant Info */}
      <div className="space-y-3">
        <h2 className="text-lg font-medium text-[#FF394A]">Applicant</h2>
        <div className="rounded-xl border border-border p-4 space-y-2">
          <p className="text-sm font-medium">{submission.name}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3 w-3" /> {submission.email}
            </span>
            {submission.telegramUsername && (
              <span className="inline-flex items-center gap-1">
                <Send className="h-3 w-3" /> {submission.telegramUsername}
              </span>
            )}
            {(submission.country || submission.state) && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {[submission.state, submission.country].filter(Boolean).join(", ")}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Users className="h-3 w-3" /> Team of {submission.teamSize}
            </span>
          </div>
        </div>
      </div>

      {/* Team Members */}
      {teamMembers.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-medium text-[#FF394A]">Team Members</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {teamMembers.map((member: TeamMember, i: number) => (
              <div
                key={i}
                className="rounded-xl border border-border p-3 space-y-1"
              >
                <p className="text-sm font-medium">{member.name}</p>
                {member.role && (
                  <p className="text-xs text-muted-foreground">{member.role}</p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <SafeMemberLink href={member.github} label="GitHub" />
                  <SafeMemberLink href={member.x} label="X/Twitter" />
                  <SafeMemberLink href={member.linkedIn} label="LinkedIn" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
