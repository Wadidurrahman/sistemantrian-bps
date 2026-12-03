'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/utils/supabase';
import { Maximize, Minimize } from 'lucide-react';

export default function DisplayTV() {
  const [queues, setQueues] = useState<any[]>([]);
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [waktu, setWaktu] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [runningText, setRunningText] = useState('Selamat Datang di Pelayanan Statistik Terpadu (PST) Badan Pusat Statistik Kota Probolinggo.');
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});

  const normalize = (value: unknown) =>
    String(value ?? '').trim().toLowerCase();

  const getQueueNumber = (queueNumber: unknown) => {
    const value = String(queueNumber ?? '').trim();
    return value || '--';
  };

  const formatJam = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':');
  };

  const fetchData = async () => {
    try {
      const { data: settings } = await supabase
        .from('app_settings')
        .select('last_reset_timestamp, running_text')
        .eq('id', 1)
        .maybeSingle();

      if (settings?.running_text) {
        setRunningText(settings.running_text);
      }

      const minTime =
        settings?.last_reset_timestamp || '1970-01-01T00:00:00.000Z';

      const { data: qData, error: qError } = await supabase
        .from('queues')
        .select('*')
        .gte('created_at', minTime)
        .order('created_at', { ascending: false });

      if (qError) {
        console.error('ERROR QUEUES:', qError);
      } else {
        setQueues(qData || []);
      }

      const { data: mData, error: mError } = await supabase
        .from('display_media')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });

      if (mError) {
        console.error('ERROR MEDIA:', mError);
      } else if (mData) {
        setMediaList(mData);
        setCurrentMediaIndex((prev) =>
          prev >= mData.length ? 0 : prev
        );
      }
    } catch (err) {
      console.error('FETCH DISPLAY ERROR:', err);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const baseUrl = window.location.origin;

      setQrCodeUrl(
        `https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=1&data=${encodeURIComponent(
          baseUrl
        )}`
      );
    }

    fetchData();

    const channelQ = supabase
      .channel('tv-queues')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'queues',
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    const channelM = supabase
      .channel('tv-media')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'display_media',
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    const channelSettings = supabase
      .channel('tv-settings')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'app_settings',
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    const timer = setInterval(() => {
      const now = new Date();

      setWaktu(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );

      setTanggal(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      );
    }, 1000);

    const fallbackPoll = setInterval(fetchData, 5000);

    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFsChange);

    return () => {
      supabase.removeChannel(channelQ);
      supabase.removeChannel(channelM);
      supabase.removeChannel(channelSettings);
      clearInterval(timer);
      clearInterval(fallbackPoll);
      document.removeEventListener(
        'fullscreenchange',
        handleFsChange
      );
    };
  }, []);

  const attemptPlayVideo = (videoEl: HTMLVideoElement | null) => {
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.playsInline = true;
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (err?.name !== 'AbortError') {
          console.warn('VIDEO PLAY WARNING:', err);
        }
      });
    }
  };

  useEffect(() => {
    if (mediaList.length === 0) return;

    const currentMedia = mediaList[currentMediaIndex];

    if (currentMedia?.media_type === 'video') {
      const videoEl = videoRefs.current[currentMedia.id];
      if (videoEl) {
        videoEl.currentTime = 0;
        attemptPlayVideo(videoEl);
      }

      const resumeInterval = setInterval(() => {
        const activeVideo = videoRefs.current[currentMedia.id];
        if (activeVideo && activeVideo.paused && !activeVideo.ended) {
          attemptPlayVideo(activeVideo);
        }
      }, 2000);

      const handleResume = () => {
        const activeVideo = videoRefs.current[currentMedia.id];
        if (activeVideo && activeVideo.paused) {
          attemptPlayVideo(activeVideo);
        }
      };

      document.addEventListener('visibilitychange', handleResume);
      window.addEventListener('focus', handleResume);

      return () => {
        clearInterval(resumeInterval);
        document.removeEventListener('visibilitychange', handleResume);
        window.removeEventListener('focus', handleResume);
      };
    }

    if (mediaList.length <= 1) return;

    const slideTimer = setInterval(() => {
      setCurrentMediaIndex(
        (prev) => (prev + 1) % mediaList.length
      );
    }, 10000);

    return () => clearInterval(slideTimer);
  }, [currentMediaIndex, mediaList]);

  const handleVideoEnded = () => {
    if (mediaList.length <= 1) return;

    setCurrentMediaIndex(
      (prev) => (prev + 1) % mediaList.length
    );
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .catch((err) => console.error(err));
    } else {
      document.exitFullscreen?.();
    }
  };

  const aktifM1 = queues.find(
    (q) =>
      normalize(q.service_type) === 'konsultasi statistik' &&
      (normalize(q.status) === 'dipanggil' || normalize(q.status) === 'sedang dilayani')
  );

  const aktifM2 = queues.find(
    (q) =>
      normalize(q.service_type) === 'pelayanan pengaduan' &&
      (normalize(q.status) === 'dipanggil' || normalize(q.status) === 'sedang dilayani')
  );

  const daftarMenunggu = queues
    .filter((q) => normalize(q.status) === 'menunggu')
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() -
        new Date(b.created_at).getTime()
    );

  const sedangMenunggu = daftarMenunggu.length;

  return (
    <div className="h-dvh w-full bg-slate-900 flex flex-col overflow-hidden font-sans">
      <main className="flex-1 flex w-full overflow-hidden">
        <section className="w-[45%] h-full flex flex-col bg-slate-50 border-r border-slate-300 z-20 overflow-hidden">
          <div className="shrink-0 h-[11vh] min-h-[75px] flex items-center justify-between px-4 lg:px-6 border-b-[5px] border-orange-500 bg-white shadow-sm z-10">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/logoBPS.jpg"
                alt="Logo"
                className="h-10 lg:h-12 w-auto object-contain shrink-0"
              />

              <div className="flex flex-col justify-center min-w-0">
                <h1 className="text-[clamp(11px,1.2vw,15px)] font-black text-blue-700 tracking-wider uppercase leading-tight truncate">
                  Badan Pusat Statistik
                </h1>

                <h2 className="text-[clamp(11px,1.2vw,15px)] font-black text-slate-400 tracking-wider uppercase leading-tight truncate">
                  Kota Probolinggo
                </h2>
              </div>
            </div>

            <div className="flex flex-col items-end shrink-0 pl-2">
              <div className="bg-blue-50 px-3 py-1 border border-blue-200 rounded-lg shadow-inner mb-1">
                <span className="text-[clamp(14px,1.6vw,22px)] font-black text-blue-900 font-mono tracking-wider leading-none">
                  {waktu || '00:00:00'}
                </span>
              </div>
              <span className="text-[clamp(9px,0.9vw,12px)] font-bold text-slate-500 tracking-tight uppercase text-right leading-none">
                {tanggal || ''}
              </span>
            </div>
          </div>

          <div className="flex-[2] min-h-0 flex flex-col items-center justify-center p-4 border-b border-slate-200 relative bg-[#0070c0]">
            <div className="flex items-center gap-2 mb-1 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />

              <h3 className="text-[clamp(11px,1.4vw,18px)] font-black text-white tracking-[0.15em] uppercase text-center">
                MEJA 1 : KONSULTASI STATISTIK
              </h3>
            </div>

            {aktifM1 ? (
              <div className="flex flex-col items-center justify-center flex-1 w-full min-h-0 my-1">
                <p className="text-[clamp(9px,0.9vw,13px)] font-bold text-blue-100 uppercase tracking-widest shrink-0">
                  SEDANG MELAYANI
                </p>

                <span className="text-[clamp(45px,8vw,120px)] font-black text-white tracking-tighter leading-none drop-shadow-sm my-1">
                  {getQueueNumber(aktifM1?.queue_number)}
                </span>

                <p className="text-[clamp(12px,1.3vw,20px)] font-bold text-white lowercase truncate max-w-full px-4 shrink-0">
                  {aktifM1?.guest_name || ''}
                </p>

                <p className="text-[clamp(9px,1.1vw,15px)] font-bold text-emerald-300 lowercase tracking-wide mt-1 shrink-0">
                  status: sedang dilayani
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 w-full min-h-0 my-2">
                <p className="text-[clamp(10px,1vw,14px)] font-bold text-blue-200 uppercase tracking-widest shrink-0 mb-3">
                  TIDAK ADA ANTREAN
                </p>
                <div className="flex items-center justify-center w-full my-2">
                  <span className="text-[clamp(40px,7vw,110px)] font-black text-white/50 tracking-tighter leading-none drop-shadow-sm">
                    --
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex-[2] min-h-0 flex flex-col items-center justify-center p-4 border-b border-slate-200 relative bg-[#f39c12]">
            <div className="flex items-center gap-2 mb-1 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />

              <h3 className="text-[clamp(11px,1.4vw,18px)] font-black text-white tracking-[0.15em] uppercase text-center">
                MEJA 2 : PELAYANAN PENGADUAN
              </h3>
            </div>

            {aktifM2 ? (
              <div className="flex flex-col items-center justify-center flex-1 w-full min-h-0 my-1">
                <p className="text-[clamp(9px,0.9vw,13px)] font-bold text-orange-100 uppercase tracking-widest shrink-0">
                  SEDANG MELAYANI
                </p>

                <span className="text-[clamp(45px,8vw,120px)] font-black text-white tracking-tighter leading-none drop-shadow-sm my-1">
                  {getQueueNumber(aktifM2?.queue_number)}
                </span>

                <p className="text-[clamp(12px,1.3vw,20px)] font-bold text-white lowercase truncate max-w-full px-4 shrink-0">
                  {aktifM2?.guest_name || ''}
                </p>

                <p className="text-[clamp(9px,1.1vw,15px)] font-bold text-green-200 lowercase tracking-wide mt-1 shrink-0">
                  status: sedang dilayani
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 w-full min-h-0 my-2">
                <p className="text-[clamp(10px,1vw,14px)] font-bold text-orange-200 uppercase tracking-widest shrink-0 mb-3">
                  TIDAK ADA ANTREAN
                </p>
                <div className="flex items-center justify-center w-full my-2">
                  <span className="text-[clamp(40px,7vw,110px)] font-black text-white/50 tracking-tighter leading-none drop-shadow-sm">
                    --
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex-[1.5] min-h-0 flex flex-col bg-[#00a65a] p-3 lg:p-4 shadow-inner shrink-0">
            <div className="flex justify-between items-center mb-2 shrink-0">
              <h3 className="text-[clamp(10px,1.1vw,14px)] font-black text-white tracking-widest uppercase">
                Antrean Berikutnya
              </h3>

              <span className="bg-green-800 text-white text-[clamp(9px,1vw,11px)] font-bold px-2.5 py-0.5 rounded-full shadow-sm border border-green-700">
                {sedangMenunggu} Menunggu
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-1 min-h-0">
              {daftarMenunggu.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between bg-white border border-slate-200 px-3 py-2 rounded-lg shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm lg:text-base font-black text-green-700 font-mono tracking-tight shrink-0">
                      {getQueueNumber(q.queue_number)}
                    </span>

                    <div className="w-[1px] h-6 bg-slate-200 shrink-0" />

                    <div className="min-w-0">
                      <p className="text-xs lg:text-sm font-bold text-slate-800 lowercase truncate">
                        {q.guest_name}
                      </p>

                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 uppercase truncate max-w-[140px]">
                          {q.service_type || 'Layanan'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold text-slate-500 font-mono">
                      {formatJam(q.created_at)}
                    </span>
                  </div>
                </div>
              ))}

              {daftarMenunggu.length === 0 && (
                <div className="h-full flex items-center justify-center">
                  <p className="text-xs font-bold text-green-100 uppercase tracking-widest">
                    Belum Ada Antrean
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="w-[55%] h-full flex flex-col relative overflow-hidden bg-slate-900">
          {!isFullscreen && (
            <button
              onClick={toggleFullScreen}
              className="absolute top-4 right-4 lg:top-6 lg:right-6 z-50 p-2.5 bg-black/50 text-white/70 hover:text-white hover:bg-black/70 rounded-lg border border-white/20 backdrop-blur-sm transition-all shadow-lg flex items-center justify-center"
            >
              <Maximize size={20} />
            </button>
          )}

          {isFullscreen && (
            <button
              onClick={toggleFullScreen}
              className="absolute top-4 right-4 lg:top-6 lg:right-6 z-50 p-2.5 bg-black/50 text-white/70 hover:text-white hover:bg-black/70 rounded-lg border border-white/20 backdrop-blur-sm transition-all shadow-lg flex items-center justify-center"
            >
              <Minimize size={20} />
            </button>
          )}

          <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-black min-h-0">
            {mediaList.length > 0 ? (
              mediaList.map((media, index) => {
                const isActive = index === currentMediaIndex;
                return (
                  <div
                    key={media.id}
                    className={`absolute inset-0 bg-black flex items-center justify-center transition-opacity duration-1000 ${
                      isActive
                        ? 'opacity-100 z-10'
                        : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    {media.media_type === 'video' ? (
                      isActive && (
                        <video
                          ref={(el) => {
                            videoRefs.current[media.id] = el;
                          }}
                          src={media.url}
                          className="w-full h-full object-fill"
                          autoPlay
                          muted
                          playsInline
                          preload="auto"
                          loop={mediaList.length === 1}
                          onCanPlay={(e) => attemptPlayVideo(e.currentTarget)}
                          onPause={(e) => {
                            if (!e.currentTarget.ended) {
                              attemptPlayVideo(e.currentTarget);
                            }
                          }}
                          onEnded={handleVideoEnded}
                          onError={() => {
                            if (mediaList.length > 1) {
                              handleVideoEnded();
                            }
                          }}
                        />
                      )
                    ) : (
                      <img
                        src={media.url}
                        alt="Slideshow"
                        className="w-full h-full object-fill"
                      />
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-slate-500 flex flex-col items-center z-10 text-center px-4">
                <span className="text-lg lg:text-2xl font-bold uppercase tracking-widest mb-2">
                  SLIDESHOW BANNER INFORMASI BPS
                </span>

                <span className="text-xs">
                  Gambar aktif slide ke-1
                </span>
              </div>
            )}

            <div className="absolute bottom-6 right-6 lg:bottom-10 lg:right-10 z-30 bg-[#fff5eb] border-2 border-orange-200 p-3 lg:p-4 rounded-xl lg:rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] flex flex-col items-center origin-bottom-right">
              <div className="flex items-center gap-2 mb-2 lg:mb-3">
                <span className="text-orange-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                    <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                    <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                    <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                    <rect width="5" height="5" x="7" y="7" rx="1" />
                    <rect width="5" height="5" x="12" y="12" rx="1" />
                  </svg>
                </span>

                <span className="text-[10px] lg:text-xs font-black text-slate-800 tracking-widest uppercase">
                  SCAN DISINI
                </span>
              </div>

              <div className="w-24 h-24 lg:w-32 lg:h-32 bg-white p-2 rounded-lg lg:rounded-xl shadow-inner border border-slate-200 flex items-center justify-center">
                {qrCodeUrl ? (
                  <img
                    src={qrCodeUrl}
                    alt="QR Code"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-200 animate-pulse rounded-lg" />
                )}
              </div>

              <p className="text-[8px] lg:text-[10px] font-bold text-orange-600 tracking-widest uppercase mt-2 lg:mt-3">
                SCAN VIA HP
              </p>
            </div>
          </div>

          <footer className="h-[8vh] min-h-[60px] max-h-[80px] w-full bg-gradient-to-r from-[#003366] to-[#b35900] flex items-center overflow-hidden shrink-0 z-30 shadow-2xl border-t-[3px] border-yellow-500">
            <div className="bg-yellow-500 text-slate-900 h-full flex items-center px-6 lg:px-8 font-black uppercase tracking-widest text-sm lg:text-base z-10 shrink-0 border-r border-yellow-600">
              INFO
            </div>

            <div className="flex-1 whitespace-nowrap overflow-hidden relative h-full flex items-center min-w-0">
              <div className="animate-[marquee_25s_linear_infinite] inline-block">
                <span className="text-[clamp(14px,1.5vw,22px)] font-bold text-white tracking-wider mx-6 lg:mx-8">
                  {runningText}
                </span>
              </div>
            </div>
          </footer>
        </section>
      </main>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes marquee {
              0% {
                transform: translateX(100vw);
              }
              100% {
                transform: translateX(-100%);
              }
            }
          `,
        }}
      />
    </div>
  );
}
