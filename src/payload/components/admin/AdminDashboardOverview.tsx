import React from 'react';
import Link from 'next/link';
import type { AdminViewServerProps } from 'payload';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Cpu,
  FileText,
  FolderOpen,
  GitBranch,
  Globe,
  Hash,
  Image as ImageIcon,
  Layers,
  Plus,
  Route,
  Users,
} from 'lucide-react';

interface ModuleCardDef {
  title: string;
  href: string;
  createHref?: string;
  countLabel: string;
  Icon: React.ComponentType<{ size?: number }>;
}

export async function AdminDashboardOverview(props: AdminViewServerProps) {
  const { payload, user } = props;

  const safeCount = async (slug: string): Promise<number> => {
    try {
      const res = await payload.count({
        collection: slug as never,
      });
      return res.totalDocs;
    } catch {
      return 0;
    }
  };

  const [
    articlesCount,
    categoriesCount,
    tagsCount,
    mediaCount,
    caseStudiesCount,
    experiencesCount,
    techStackCount,
    reposCount,
    redirectsCount,
    usersCount,
  ] = await Promise.all([
    safeCount('articles'),
    safeCount('categories'),
    safeCount('tags'),
    safeCount('media'),
    safeCount('case-studies'),
    safeCount('experiences'),
    safeCount('tech-stack'),
    safeCount('repositories'),
    safeCount('redirects'),
    safeCount('users'),
  ]);

  const groups: { title: string; items: ModuleCardDef[] }[] = [
    {
      title: 'Content & Editorial',
      items: [
        {
          title: 'Articles',
          href: '/admin/collections/articles',
          createHref: '/admin/collections/articles/create',
          countLabel: `${articlesCount} Records`,
          Icon: FileText,
        },
        {
          title: 'Categories',
          href: '/admin/collections/categories',
          createHref: '/admin/collections/categories/create',
          countLabel: `${categoriesCount} Records`,
          Icon: FolderOpen,
        },
        {
          title: 'Tags',
          href: '/admin/collections/tags',
          createHref: '/admin/collections/tags/create',
          countLabel: `${tagsCount} Records`,
          Icon: Hash,
        },
        {
          title: 'Media Library',
          href: '/admin/collections/media',
          createHref: '/admin/collections/media/create',
          countLabel: `${mediaCount} Files`,
          Icon: ImageIcon,
        },
      ],
    },
    {
      title: 'Portfolio & Career',
      items: [
        {
          title: 'Case Studies',
          href: '/admin/collections/case-studies',
          createHref: '/admin/collections/case-studies/create',
          countLabel: `${caseStudiesCount} Records`,
          Icon: Layers,
        },
        {
          title: 'Experiences',
          href: '/admin/collections/experiences',
          createHref: '/admin/collections/experiences/create',
          countLabel: `${experiencesCount} Roles`,
          Icon: Briefcase,
        },
        {
          title: 'Tech Stack',
          href: '/admin/collections/tech-stack',
          createHref: '/admin/collections/tech-stack/create',
          countLabel: `${techStackCount} Tools`,
          Icon: Cpu,
        },
        {
          title: 'Repositories',
          href: '/admin/collections/repositories',
          createHref: '/admin/collections/repositories/create',
          countLabel: `${reposCount} Repos`,
          Icon: GitBranch,
        },
      ],
    },
    {
      title: 'Global & System',
      items: [
        {
          title: 'Site Profile',
          href: '/admin/globals/site-profile',
          countLabel: 'Global Setting',
          Icon: Globe,
        },
        {
          title: 'SEO Redirects',
          href: '/admin/collections/redirects',
          createHref: '/admin/collections/redirects/create',
          countLabel: `${redirectsCount} Rules`,
          Icon: Route,
        },
        {
          title: 'Google Analytics',
          href: '/admin/analytics',
          countLabel: 'Live Telemetry',
          Icon: BarChart3,
        },
        {
          title: 'Admin Users',
          href: '/admin/collections/users',
          createHref: '/admin/collections/users/create',
          countLabel: `${usersCount} Accounts`,
          Icon: Users,
        },
      ],
    },
  ];

  const displayName =
    (user && typeof user === 'object' && 'email' in user && typeof user.email === 'string'
      ? user.email.split('@')[0]
      : 'Husni') || 'Husni';

  return (
    <div className="cms-overview">
      {/* Welcome Banner */}
      <div className="cms-welcome-card">
        <div>
          <h1 className="cms-welcome-title">Welcome back, {displayName}!</h1>
          <p className="cms-welcome-sub">
            Manage your editorial articles, shipped portfolio systems, and SEO settings from{' '}
            <strong style={{ color: 'var(--cms-text-main)' }}>Husni CMS</strong>.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            minHeight: 44,
            padding: '10px 16px',
            borderRadius: 6,
            background: 'var(--cms-primary-bg)',
            color: 'var(--cms-primary-fg)',
            fontSize: 13,
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          <span>View Live Site</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      {/* Grouped Module Grids */}
      {groups.map((group) => (
        <div key={group.title}>
          <h2 className="cms-group-heading">{group.title}</h2>
          <div className="cms-module-grid">
            {group.items.map((item) => {
              const Icon = item.Icon;
              return (
                <div key={item.title} className="cms-module-card">
                  <div className="cms-module-top">
                    <Link href={item.href} className="cms-module-title-wrap">
                      <span className="cms-module-icon">
                        <Icon size={17} />
                      </span>
                      <span>{item.title}</span>
                    </Link>

                    {item.createHref && (
                      <Link
                        href={item.createHref}
                        title={`Create new ${item.title}`}
                        aria-label={`Create new ${item.title}`}
                        className="cms-module-plus"
                      >
                        <Plus size={14} aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  <div className="cms-module-bottom">
                    <span className="cms-module-count">{item.countLabel}</span>
                    <Link href={item.href} className="cms-module-manage">
                      Manage
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
