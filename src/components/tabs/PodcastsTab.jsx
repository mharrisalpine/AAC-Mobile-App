import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, ExternalLink, Headphones } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { getLatestPodcasts } from '@/lib/memberApi';
import { openExternalUrl } from '@/lib/mobileNavigation';

const PodcastsTab = () => {
  const [podcasts, setPodcasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPodcasts = async () => {
      setLoading(true);
      try {
        const data = await getLatestPodcasts();
        setPodcasts(Array.isArray(data?.podcasts) ? data.podcasts : []);
      } catch (error) {
        console.error('Error fetching podcasts:', error);
        toast({
          title: 'Error fetching podcasts',
          description: 'Could not load the latest episodes.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPodcasts();
  }, []);

  const normalizedPodcasts = useMemo(
    () =>
      podcasts
        .map((podcast, index) => ({
          ...podcast,
          episodeId: podcast.source_url || podcast.embed_url || podcast.title || `episode-${index}`,
        }))
        .filter((podcast) => podcast.embed_url),
    [podcasts]
  );

  return (
    <div className="py-1">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-[#c8a43a] p-2.5 text-black">
            <Headphones className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-black">AAC Podcasts</h2>
            <p className="text-sm text-black/70">Listen to the latest episodes directly in the Spotify player.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center text-black">Loading latest episodes...</div>
        ) : normalizedPodcasts.length === 0 ? (
          <div className="card-gradient rounded-[24px] border border-stone-200 p-6 text-center text-black/75">
            No podcast episodes are available right now.
          </div>
        ) : (
          <div className="grid gap-4">
            {normalizedPodcasts.map((podcast, index) => (
              <motion.article
                key={podcast.episodeId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="card-gradient rounded-[24px] border border-stone-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#a07f21]">
                      <CalendarDays className="h-4 w-4" />
                      <span>{podcast.published_at ? new Date(podcast.published_at).toLocaleDateString() : 'Latest episode'}</span>
                    </div>
                    <h3 className="mt-3 text-xl font-bold leading-tight text-black">
                      {podcast.title || `Podcast Episode ${index + 1}`}
                    </h3>
                  </div>
                  {podcast.source_url ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => openExternalUrl(podcast.source_url)}
                      className="h-10 w-10 shrink-0 border-stone-300 bg-white text-black hover:bg-stone-100"
                      aria-label="Open episode in Spotify"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  ) : null}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-black/75">
                  {podcast.description || 'Listen to the latest AAC podcast episode in Spotify.'}
                </p>

                <div className="mt-4 overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-[0_14px_26px_rgba(0,0,0,0.08)]">
                  <iframe
                    title={podcast.title || `AAC podcast episode ${index + 1}`}
                    src={podcast.embed_url}
                    width="100%"
                    height="232"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block w-full"
                    style={{ border: 0 }}
                  />
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default PodcastsTab;
