import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { BookOpen, ExternalLink, FileText, Newspaper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { mainSiteHref } from '@/lib/mainWebsiteNav';
import { openExternalUrl } from '@/lib/mobileNavigation';

const publicationLinks = [
  {
    title: 'American Alpine Journal',
    description: 'Explore long-form climbing stories, routes, and alpine reporting from the AAC.',
    href: mainSiteHref('/publications/aaj'),
    icon: BookOpen,
  },
  {
    title: 'Accidents in North American Climbing',
    description: 'Read the AAC safety publication focused on incident reporting and lessons learned.',
    href: mainSiteHref('/publications/accidents'),
    icon: FileText,
  },
  {
    title: 'The Line',
    description: 'Catch the club’s newsletter, updates, and current stories in one place.',
    href: mainSiteHref('/line-archive'),
    icon: Newspaper,
  },
];

const PublicationsPage = () => {
  return (
    <>
      <Helmet>
        <title>Publications - American Alpine Club</title>
        <meta name="description" content="Read AAC publications, journals, and member stories from the mobile app." />
      </Helmet>

      <div className="min-h-screen px-0 py-1">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-4"
        >
          <section className="rounded-[24px] border border-stone-200 bg-[rgba(250,248,245,0.96)] p-5 shadow-[0_18px_36px_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-[#c8a43a] p-3 text-black">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-black">Publications</h1>
                <p className="mt-1 text-sm text-black/75">
                  Open AAC journals, safety reporting, and newsletters from the mobile app.
                </p>
              </div>
            </div>
          </section>

          <section className="grid gap-4">
            {publicationLinks.map((item, index) => (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="card-gradient rounded-[24px] border border-stone-200 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="mb-3 inline-flex rounded-full bg-[rgba(200,164,58,0.18)] p-2.5 text-[#6b5310]">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-xl font-bold text-black">{item.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-black/75">{item.description}</p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={() => openExternalUrl(item.href)}
                  className="mt-4 h-11 w-full bg-[#b71c1c] text-white hover:bg-[#8f1515]"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open Publication
                </Button>
              </motion.article>
            ))}
          </section>
        </motion.div>
      </div>
    </>
  );
};

export default PublicationsPage;
