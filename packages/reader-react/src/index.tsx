"use client";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";
import type {
  Story,
  ReadingAnchor,
  ReaderPrefs,
} from "@firstscene/story-schema";
import { resolvePresentation } from "@firstscene/reader-core";
import { useReadingLayout } from "./use-reading-layout.js";
import type {
  ReadingFrame,
  ReadingPositionTracking,
} from "./use-reading-layout.js";
export type { ReadingPositionTracking } from "./use-reading-layout.js";
import { useReaderMotion } from "./use-reader-motion.js";
import { useReaderTextEffects } from "./use-reader-text-effects.js";
import { useInlineSceneMotion } from "./inline-scene-motion.js";
import { ReaderBackground, useReaderBackground } from "./reader-background.js";
import {
  ReaderBackdropPulse,
  playReaderBackdropPulse,
} from "./reader-backdrop-pulse.js";
import type { ReaderBackgroundEffect } from "./reader-background.js";
export type { ReaderBackgroundEffect } from "./reader-background.js";
import { SceneIllustration } from "./scene-illustration.js";
import type { IllustrationEffect } from "./scene-illustration.js";
export type { IllustrationEffect } from "./scene-illustration.js";
import { ReadingDocument } from "./reading-document.js";
export { ReadingDocument } from "./reading-document.js";
import { Button, IconButton } from "@firstscene/ui/primitives";
import { ResponsiveAsset, isAssetVariant } from "@firstscene/ui/images";
import type { AssetProps } from "@firstscene/ui/images";
export type AssetMap = Readonly<Record<string, AssetProps>>;
export type StoryReaderProps = {
  story: Story;
  assets: AssetMap;
  preferences: ReaderPrefs;
  initialAnchor?: ReadingAnchor | null;
  /** Snapshot captured before an explicit user preference layout change. */
  layoutAnchor?: ReadingAnchor | null;
  layoutRevision?: number;
  onLayoutRestored?: () => void;
  onAnchorChange?: (anchor: ReadingAnchor) => void;
  positionTracking?: ReadingPositionTracking;
  onBookmark?: (beatId: string) => void;
  bookmarkedBeatIds?: readonly string[];
  bookmarkDisabled?: boolean;
  onComplete?: () => void;
  sceneTransition?: "fade" | "slide";
  openingCover?: AssetProps;
  backgroundEffect?: ReaderBackgroundEffect | undefined;
  illustrationEffects?: Readonly<Partial<Record<string, IllustrationEffect>>>;
  renderOpeningArtwork?: (artwork: ReactNode) => ReactNode;
};
const subscribeReduced = (notify: () => void) => {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const reducedSnapshot = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const subscribeMobile = (notify: () => void) => {
  const query = matchMedia("(max-width:1024px)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const mobileSnapshot = () => matchMedia("(max-width:1024px)").matches;
const subscribeHidden = (notify: () => void) => {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
};
const hiddenSnapshot = () => document.visibilityState === "hidden";
const serverTrue = () => true;
const fallback: AssetProps = { variants: [], alt: "", decorative: true };
export function StoryReader({
  story,
  assets,
  preferences,
  initialAnchor,
  layoutAnchor,
  layoutRevision = 0,
  onLayoutRestored,
  onAnchorChange,
  positionTracking,
  onBookmark,
  bookmarkedBeatIds = [],
  bookmarkDisabled = false,
  onComplete,
  sceneTransition = "fade",
  openingCover,
  backgroundEffect,
  illustrationEffects,
  renderOpeningArtwork,
}: StoryReaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const playedIllustrations = useRef(new Set<string>());
  const osReduced = useSyncExternalStore(
      subscribeReduced,
      reducedSnapshot,
      serverTrue,
    ),
    mobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, serverTrue),
    hidden = useSyncExternalStore(subscribeHidden, hiddenSnapshot, serverTrue);
  const reduced = preferences.reduceMotion || osReduced || hidden;
  const backdrop =
    preferences.mode === "cinematic" && !reduced ? backgroundEffect : undefined;
  const background = useReaderBackground(story, backdrop);
  const pulseLayer = useRef<HTMLDivElement>(null);
  const pulseOnTextBeat = backdrop?.pulseOnTextBeat;
  const onEffectStart = useCallback(
    (beatId: string) => {
      if (beatId === pulseOnTextBeat)
        playReaderBackdropPulse(pulseLayer.current);
    },
    [pulseOnTextBeat],
  );
  const onTextFrame = useReaderTextEffects(
    root,
    story,
    preferences,
    reduced,
    onEffectStart,
  );
  const onBackgroundFrame = background.onReadingFrame;
  const onReadingFrame = useCallback<ReadingFrame>(
    (anchor, anchorY, layout, ready, allowReplay) => {
      onBackgroundFrame?.(anchor, anchorY, layout);
      if (ready) onTextFrame?.(layout, allowReplay);
    },
    [onBackgroundFrame, onTextFrame],
  );
  const { state, firstScene } = useReadingLayout({
    root,
    story,
    initialAnchor,
    layoutAnchor,
    layoutRevision,
    onLayoutRestored,
    onAnchorChange,
    positionTracking,
    preferences,
    mobile,
    onReadingFrame:
      onBackgroundFrame || onTextFrame ? onReadingFrame : undefined,
  });
  const presentation = resolvePresentation(story, state.beatId, {
    ...preferences,
    reduceMotion: reduced,
  });
  const sceneIndex = Math.max(
    0,
    story.scenes.findIndex((s) => s.id === presentation.sceneId),
  );
  const previousScene =
    story.scenes.find((s) => s.id === state.previousSceneId) ?? firstScene;
  const previousIndex = story.scenes.indexOf(previousScene);
  const slideDirection =
    sceneTransition === "slide" &&
    state.animateScene &&
    previousIndex !== sceneIndex
      ? previousIndex < sceneIndex
        ? "forward"
        : "backward"
      : null;
  useReaderMotion({
    state,
    preferences,
    sceneId: presentation.sceneId,
    reduced,
    stage,
    mobile,
    slideDirection,
  });
  useInlineSceneMotion(
    root,
    mobile &&
      sceneTransition === "slide" &&
      preferences.mode === "cinematic" &&
      !reduced,
  );
  const currentScene = story.scenes[sceneIndex]!;
  const currentIllustration = illustrationEffects?.[currentScene.id];
  const illustrationBeatIndex = currentScene.beats.findIndex(
    ({ id }) => id === currentIllustration?.beatId,
  );
  const currentBeatIndex = currentScene.beats.findIndex(
    ({ id }) => id === state.beatId,
  );
  useEffect(() => {
    if (preferences.mode === "plain" || mobile) return;
    const nextScene = story.scenes[sceneIndex + 1];
    const candidates = nextScene
      ? assets[nextScene.backgroundAssetId]?.variants.filter(isAssetVariant)
      : undefined;
    const preferred = candidates?.filter(
      (variant) => variant.format === "avif",
    );
    const variant = (preferred?.length ? preferred : candidates)?.sort(
      (a, b) => Math.abs(a.width - 960) - Math.abs(b.width - 960),
    )[0];
    if (!variant) return;
    const image = new Image();
    image.decoding = "async";
    image.src = variant.path;
    image.decode().catch(() => {});
    return () => image.removeAttribute("src");
  }, [assets, story, sceneIndex, preferences.mode, mobile]);
  const getAsset = (id: string) => assets[id] ?? fallback;
  const portrait = (id: string | null, enabled = true) =>
    id ? (
      <figure className="fs-reader-portrait">
        <ResponsiveAsset
          {...(enabled ? getAsset(id) : fallback)}
          decorative
          alt=""
          aspectRatio="2 / 3"
          sizes="96px"
        />
        <figcaption>{story.characters[0]?.name}</figcaption>
      </figure>
    ) : null;
  const coverVariants = openingCover?.variants.filter(isAssetVariant);
  const previewCover =
    coverVariants?.find(
      (variant) => variant.format === "webp" && variant.width === 640,
    ) ?? coverVariants?.find((variant) => variant.format === "webp");
  const coverStyle = previewCover
    ? ({ "--fs-opening-cover": `url("${previewCover.path}")` } as CSSProperties)
    : undefined;
  const stageImage = (
    <div
      ref={stage}
      className="fs-reader-stage-image"
      data-opening-cover={
        (sceneIndex === 0 && coverStyle !== undefined) || undefined
      }
      style={sceneIndex === 0 ? coverStyle : undefined}
    >
      <div data-scene-layer="previous" aria-hidden="true">
        <ResponsiveAsset
          {...getAsset(previousScene.backgroundAssetId)}
          decorative
          alt=""
          aspectRatio="16 / 10"
        />
      </div>
      <div data-scene-layer="current">
        <SceneIllustration
          asset={{
            ...getAsset(currentScene.backgroundAssetId),
            decorative: true,
            alt: "",
            priority: sceneIndex === 0,
            aspectRatio: "16 / 10",
          }}
          effect={currentIllustration}
          enabled={
            !mobile &&
            (reduced ||
              (illustrationBeatIndex >= 0 &&
                currentBeatIndex >= illustrationBeatIndex))
          }
          reduced={reduced}
          played={playedIllustrations}
        />
      </div>
      {backdrop && <div className="fs-reader-moment-art" aria-hidden="true" />}
    </div>
  );
  return (
    <div
      ref={root}
      className={`fs-reader fs-reader-${preferences.mode}`}
      data-theme={preferences.theme}
      data-mood={presentation.mood}
      data-active-beat={state.beatId}
      data-active-scene={presentation.sceneId}
      data-motion={reduced ? "reduced" : "full"}
      style={
        { "--fs-reading-size": preferences.fontSize + "px" } as CSSProperties
      }
    >
      {backdrop ? (
        <>
          <ReaderBackground
            attach={background.attach}
            motif={backdrop.motif}
            wrapShape={
              pulseOnTextBeat
                ? (shape) => (
                    <ReaderBackdropPulse layer={pulseLayer}>
                      {shape}
                    </ReaderBackdropPulse>
                  )
                : undefined
            }
          />
          <div className="fs-reader-moment-edges" aria-hidden="true" />
        </>
      ) : null}
      {preferences.mode === "cinematic" ? (
        <aside className="fs-reader-stage" aria-label="현재 장면">
          {!mobile && renderOpeningArtwork
            ? renderOpeningArtwork(stageImage)
            : stageImage}
          <div className="fs-reader-stage-caption">
            <span>{String(sceneIndex + 1).padStart(2, "0")}</span>
            <p>{currentScene.title}</p>
          </div>
          {portrait(currentScene.portraitAssetId)}
        </aside>
      ) : null}
      <ReadingDocument
        story={story}
        enhanced
        renderSceneLead={(scene, index) => {
          if (preferences.mode !== "cinematic") return null;
          const nearby = Math.abs(index - sceneIndex) <= 1;
          const artwork = (
            <SceneIllustration
              asset={{
                ...(mobile ? getAsset(scene.backgroundAssetId) : fallback),
                decorative: true,
                alt: "",
                priority: index === 0,
                aspectRatio: "16 / 10",
              }}
              effect={illustrationEffects?.[scene.id]}
              enabled={mobile}
              nearby={nearby}
              mobile
              reduced={reduced}
              played={playedIllustrations}
            />
          );
          return (
            <div
              className="fs-reader-mobile-image"
              data-scene-slide={sceneTransition === "slide" || undefined}
              data-opening-cover={
                (index === 0 && coverStyle !== undefined) || undefined
              }
              style={index === 0 ? coverStyle : undefined}
            >
              {mobile && index === 0 && renderOpeningArtwork
                ? renderOpeningArtwork(artwork)
                : artwork}
              {mobile && backdrop && index === sceneIndex && (
                <div className="fs-reader-moment-art" aria-hidden="true" />
              )}
              {portrait(scene.portraitAssetId, mobile && nearby)}
            </div>
          );
        }}
        renderBeatAction={
          onBookmark &&
          ((beat) => (
            <IconButton
              className="fs-beat-bookmark"
              label={
                bookmarkedBeatIds.includes(beat.id)
                  ? "이 문장 저장 해제"
                  : "이 문장 저장"
              }
              pressed={bookmarkedBeatIds.includes(beat.id)}
              disabled={bookmarkDisabled}
              icon={bookmarkedBeatIds.includes(beat.id) ? "★" : "☆"}
              onClick={() => onBookmark(beat.id)}
            />
          ))
        }
      >
        {onComplete ? (
          <div className="fs-reader-completion">
            <Button onClick={onComplete}>이 이야기를 다 읽었어요</Button>
          </div>
        ) : null}
      </ReadingDocument>
    </div>
  );
}
