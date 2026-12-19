import { useEffect, useRef, useState } from 'react';
import { TourbillonScene, WatchPoseTarget, WatchVisualConfig } from '../three/TourbillonScene';

interface TimepieceCanvasProps {
  config: WatchVisualConfig;
  pose: WatchPoseTarget;
  darkMode: boolean;
  allowDrag?: boolean;
  resetSignal?: number;
  className?: string;
  ariaLabel?: string;
}

export function TimepieceCanvas({
  config,
  pose,
  darkMode,
  allowDrag = true,
  resetSignal = 0,
  className = '',
  ariaLabel = 'Интерактивная 3D-модель механических часов с турбийоном',
}: TimepieceCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<TourbillonScene | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    try {
      const instance = new TourbillonScene(el, config, allowDrag, darkMode);
      instance.setPoseTarget(pose);
      sceneRef.current = instance;
      return () => {
        instance.dispose();
        sceneRef.current = null;
      };
    } catch {
      setWebglFailed(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowDrag]);

  useEffect(() => {
    sceneRef.current?.setDarkMode(darkMode);
  }, [darkMode]);

  useEffect(() => {
    sceneRef.current?.updateConfig(config);
  }, [
    config.alloyColor,
    config.alloyRoughness,
    config.alloyMetalness,
    config.dialColor,
    config.dialAccent,
    config.strapColor,
    config.strapStitch,
    config.strapRoughness,
  ]);

  useEffect(() => {
    sceneRef.current?.setPoseTarget(pose);
  }, [pose.rotX, pose.rotY, pose.rotZ, pose.posX, pose.posY, pose.camZ, pose.explode]);

  useEffect(() => {
    if (resetSignal > 0) {
      sceneRef.current?.resetDrag();
    }
  }, [resetSignal]);

  if (webglFailed) {
    return (
      <div className={`canvas-fallback ${className}`} role="img" aria-label={ariaLabel}>
        <img src="./images/atelier-craft.jpg" alt={ariaLabel} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`timepiece-canvas ${className}`}
      role="img"
      aria-label={ariaLabel}
    />
  );
}
