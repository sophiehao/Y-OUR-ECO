import { useCallback, useEffect, useRef, useState } from 'react';
import cameraIcon from '../assets/icons/camera-32.svg';
import closeIcon from '../assets/icons/x-20-line.svg';
import styles from './Mobile.module.css';

interface CameraCaptureProps {
  /** The picture you chose with "Submit photo". */
  onPhoto: (file: File) => void;
  onClose: () => void;
}

/**
 * Taking a picture on mobile (Figma 1049:9303, 1051:9761): the webcam fills the
 * screen with a round shutter and Cancel; after the shot, a preview with
 * "Edit" (take it again), "Submit photo" and "Cancel".
 */
export function CameraCapture({ onPhoto, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  // The camera runs while the live view shows, and stops for the preview.
  useEffect(() => {
    if (shot) return;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser can’t open a camera here.');
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 } }, audio: false })
      .then((stream) => {
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        streamRef.current = stream;
        setError(null);
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => {
        if (!cancelled) setError('Allow camera access in your browser to take a picture.');
      });
    return () => {
      cancelled = true;
      stop();
    };
  }, [shot, stop]);

  useEffect(
    () => () => {
      if (shot) URL.revokeObjectURL(shot.url);
    },
    [shot],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const takePicture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `sighting-${Date.now()}.jpg`, { type: 'image/jpeg' });
        setShot({ file, url: URL.createObjectURL(blob) });
      },
      'image/jpeg',
      0.9,
    );
  };

  // No camera: pick a file instead, so the flow still works.
  const pickFile = (file: File | undefined) => {
    if (file) setShot({ file, url: URL.createObjectURL(file) });
  };

  if (shot) {
    return (
      <div className={styles.camera} role="dialog" aria-modal="true" aria-label="Your picture">
        <button type="button" className={styles.previewClose} onClick={onClose} aria-label="Close">
          <img src={closeIcon} alt="" width={20} height={20} />
        </button>
        <div className={styles.preview}>
          <div className={styles.previewTop}>
            <button type="button" className={styles.editTag} onClick={() => setShot(null)}>
              Edit
            </button>
            <img className={styles.previewPhoto} src={shot.url} alt="The picture you just took" />
          </div>
          <div className={styles.previewButtons}>
            <button type="button" className={styles.previewSubmit} onClick={() => onPhoto(shot.file)}>
              Submit photo
            </button>
            <button type="button" className={styles.previewCancel} onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.camera} ${styles.cameraLive}`} role="dialog" aria-modal="true" aria-label="Camera">
      <video ref={videoRef} className={styles.video} autoPlay playsInline muted />
      {error && (
        <div className={styles.cameraError}>
          <p>{error}</p>
          <label className={styles.lightButton}>
            <input className={styles.srOnly} type="file" accept="image/*" onChange={(e) => pickFile(e.target.files?.[0])} />
            Choose a photo instead
          </label>
        </div>
      )}
      <div className={styles.cameraControls}>
        <button
          type="button"
          className={styles.shutter}
          onClick={takePicture}
          disabled={!!error}
          aria-label="Take picture"
        >
          <img src={cameraIcon} alt="" width={32} height={32} />
        </button>
        <button type="button" className={styles.glassButton} onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
