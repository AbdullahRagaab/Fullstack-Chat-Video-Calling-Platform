import { VideoIcon } from "lucide-react";

function CallButton({ handleVideoCall }) {
  return (
    <button
      onClick={handleVideoCall}
      className="btn btn-success btn-sm text-white absolute top-2 right-3 z-10"
      aria-label="Start video call"
      title="Start video call"
    >
      <VideoIcon className="size-5" />
    </button>
  );
}

export default CallButton;
