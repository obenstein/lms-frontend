"use client";

import axios from "axios";
import { Clapperboard, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChapterVideoPlayer } from "@/components/chapter-video-player";
import { useConfettiStore } from "@/hooks/use-confetti-store";
import toast from "react-hot-toast";

interface VideoPlayerProps {
  playbackId: string | null;
  videoUrl: string | null;
  courseId: string;
  chapterId: string;
  nextChapterId?: string;
  isLocked: boolean;
  lockMessage: string;
  title: string;
}

const Notice = ({
  icon: Icon,
  title,
  message,
}: {
  icon: typeof Lock;
  title: string;
  message?: string;
}) => (
  <div className="absolute inset-0 flex items-center justify-center flex-col gap-y-2 sm:gap-y-3 bg-neutral-800 px-6 text-center">
    <Icon className="h-8 w-8 sm:h-12 sm:w-12 text-yellow-300" />
    <p className="text-base sm:text-xl font-bold text-white">{title}</p>
    {message && <p className="text-base text-neutral-300">{message}</p>}
  </div>
);

export const VideoPlayer = ({
  chapterId,
  courseId,
  isLocked,
  lockMessage,
  nextChapterId,
  playbackId,
  videoUrl,
  title,
}: VideoPlayerProps) => {
  const router = useRouter();
  const confetti = useConfettiStore();

  const onEnd = async () => {
    try {
      await axios.post(
        `/api/courses/${courseId}/chapters/${chapterId}/progress`,
        {
          isCompleted: true,
        }
      );

      if (nextChapterId) {
        toast.success("Video complete! 🎉");
      } else {
        toast.success("GREAT! You have finished the course successfully.");
        confetti.onOpen();
        router.push(`/courses/${courseId}/overview`);
      }

      router.refresh();
    } catch (error) {
      toast.error("We couldn't save your progress. Please try again.");
    }
  };

  if (isLocked) {
    return <Notice icon={Lock} title="This video is locked" message={lockMessage} />;
  }

  if (!playbackId && !videoUrl) {
    return (
      <Notice icon={Clapperboard} title="Video coming soon" message="Check back a little later." />
    );
  }

  return (
    <ChapterVideoPlayer
      playbackId={playbackId}
      videoUrl={videoUrl}
      title={title}
      autoPlay
      onEnded={onEnd}
    />
  );
};
