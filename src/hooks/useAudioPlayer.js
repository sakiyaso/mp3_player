import { useState, useRef, useCallback, useEffect } from 'react';
import { getMediaUrl } from '../utils/metadata';

function shuffleArray(arr, keepIndex) {
  const result = [...arr];
  if (keepIndex >= 0 && keepIndex < result.length) {
    [result[0], result[keepIndex]] = [result[keepIndex], result[0]];
  }
  for (let i = result.length - 1; i > 1; i--) {
    const j = 1 + Math.floor(Math.random() * i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function useAudioPlayer() {
  const audioRef = useRef(null);
  const preloadRef = useRef(null);
  const [trackList, setTrackList] = useState([]);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off');
  const isShuffleRef = useRef(false);
  const repeatModeRef = useRef('off');
  const queueRef = useRef([]);
  const currentIndexRef = useRef(-1);

  useEffect(() => { isShuffleRef.current = isShuffle; }, [isShuffle]);
  useEffect(() => { repeatModeRef.current = repeatMode; }, [repeatMode]);
  useEffect(() => { queueRef.current = queue; }, [queue]);
  useEffect(() => { currentIndexRef.current = currentIndex; }, [currentIndex]);

  useEffect(() => {
    const audio = new Audio();
    audio.volume = 0.7;
    audioRef.current = audio;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      const rm = repeatModeRef.current;
      if (rm === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      const q = queueRef.current;
      const ci = currentIndexRef.current;
      if (ci < q.length - 1) {
        setCurrentIndex(ci + 1);
      } else if (rm === 'all') {
        if (isShuffleRef.current) {
          const newQueue = shuffleArray(q, 0);
          setQueue(newQueue);
        }
        setCurrentIndex(0);
      } else {
        setIsPlaying(false);
      }
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audio.src = '';
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || currentIndex < 0 || currentIndex >= queue.length) return;

    const track = queue[currentIndex];
    if (!track) return;
    const url = getMediaUrl(track.filePath);
    if (!url) return;

    audio.src = url;
    audio.play().catch(() => {});

    if (preloadRef.current) {
      preloadRef.current.src = '';
      preloadRef.current = null;
    }
    const nextIdx = currentIndex + 1;
    if (nextIdx < queue.length) {
      const preloader = new Audio();
      preloader.preload = 'auto';
      preloader.src = getMediaUrl(queue[nextIdx].filePath);
      preloadRef.current = preloader;
    }

    return () => {
      if (preloadRef.current) {
        preloadRef.current.src = '';
        preloadRef.current = null;
      }
    };
  }, [currentIndex, queue]);

  const currentTrack = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;

  const setQueueAndPlay = useCallback((tracks, startTrack) => {
    setTrackList(tracks);
    let q = [...tracks];
    let idx = 0;
    if (startTrack) {
      idx = tracks.findIndex((t) => t.id === startTrack.id);
      if (idx < 0) idx = 0;
    }
    if (isShuffleRef.current) {
      q = shuffleArray(tracks, idx);
      idx = 0;
    }
    setQueue(q);
    setCurrentIndex(idx);
  }, []);

  const playTrack = useCallback((track) => {
    const idx = queue.findIndex((t) => t.id === track.id);
    if (idx >= 0) {
      setCurrentIndex(idx);
    } else {
      setQueueAndPlay(trackList.length ? trackList : [track], track);
    }
  }, [queue, trackList, setQueueAndPlay]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, []);

  const play = useCallback(() => {
    audioRef.current?.play().catch(() => {});
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const next = useCallback(() => {
    const q = queueRef.current;
    const ci = currentIndexRef.current;
    if (q.length === 0) return;
    if (ci < q.length - 1) {
      setCurrentIndex(ci + 1);
    } else if (repeatModeRef.current === 'all') {
      if (isShuffleRef.current) {
        const newQueue = shuffleArray(q, 0);
        setQueue(newQueue);
      }
      setCurrentIndex(0);
    }
  }, []);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    const ci = currentIndexRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    if (ci > 0) {
      setCurrentIndex(ci - 1);
    } else if (repeatModeRef.current === 'all') {
      setCurrentIndex(queueRef.current.length - 1);
    }
  }, []);

  const seek = useCallback((time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const setVolume = useCallback((vol) => {
    const v = Math.max(0, Math.min(1, vol));
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => {
      const next = !prev;
      const q = queueRef.current;
      const ci = currentIndexRef.current;
      if (next && q.length > 0) {
        const newQueue = shuffleArray(q, ci);
        setQueue(newQueue);
        setCurrentIndex(0);
      } else if (!next && trackList.length > 0) {
        const current = q[ci];
        const origIdx = trackList.findIndex((t) => t.id === current?.id);
        setQueue([...trackList]);
        setCurrentIndex(origIdx >= 0 ? origIdx : 0);
      }
      return next;
    });
  }, [trackList]);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  return {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isShuffle,
    repeatMode,
    queue,
    play,
    pause,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleShuffle,
    cycleRepeat,
    setQueueAndPlay,
    playTrack,
  };
}