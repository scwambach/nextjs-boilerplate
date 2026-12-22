"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { ImageData } from "@/utils/types";
import { getPosterUrl } from "@/components/modules/VideoBlock/logic";
import { startVideo, toggleVideo } from "./logic";
import "./styles.scss";

export interface VideoBackgroundProps {
  url: string;
  poster?: ImageData;
}

export default function VideoBackground({ url, poster }: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    startVideo(videoRef.current);
  }, []);

  return (
    <>
      <video
        ref={videoRef}
        className="video-background"
        loop
        muted
        playsInline
        poster={getPosterUrl(poster, "videoBackground")}
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source src={url} />
      </video>
      <button
        type="button"
        className="video-background-toggle"
        onClick={() => toggleVideo(videoRef.current)}
        aria-label={
          isPlaying ? "Pause background video" : "Play background video"
        }
      >
        {isPlaying ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
      </button>
    </>
  );
}
