import { gsap } from "gsap";
import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  Raycaster,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  WebGLRenderer,
  type Texture,
} from "three";

export type BookshelfCover = {
  src: string;
  title: string;
  author?: string;
  href: string;
};

function titleLines(
  context: CanvasRenderingContext2D,
  title: string,
  width: number,
) {
  const lines: string[] = [];
  for (const word of title.split(/\s+/)) {
    const last = lines.at(-1);
    if (last && context.measureText(last + " " + word).width <= width) {
      lines[lines.length - 1] = last + " " + word;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

function frontCoverTexture(
  image: HTMLImageElement,
  { title, author }: BookshelfCover,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = Math.round(
    (canvas.width * image.naturalHeight) / image.naturalWidth,
  );
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  const { width, height } = canvas;
  context.drawImage(image, 0, 0, width, height);

  const shade = context.createLinearGradient(0, height * 0.44, 0, height);
  shade.addColorStop(0, "transparent");
  shade.addColorStop(0.42, "rgba(13, 15, 21, .74)");
  shade.addColorStop(1, "rgba(13, 15, 21, .97)");
  context.fillStyle = shade;
  context.fillRect(0, height * 0.44, width, height * 0.56);
  context.textAlign = "center";
  context.textBaseline = "middle";
  const usableWidth = width * 0.84;
  const titleSize = 64;
  context.fillStyle = "#fff7e8";
  context.font = `bold ${titleSize}px "Noto Serif KR", "AppleMyungjo", Batang, serif`;
  const lines = titleLines(context, title, usableWidth);
  const lineHeight = titleSize * 1.24;
  const titleBottom = author ? height * 0.79 : height * 0.85;
  lines.forEach((line, i) =>
    context.fillText(
      line,
      width / 2,
      titleBottom - (lines.length - 1 - i) * lineHeight,
      usableWidth,
    ),
  );
  if (author) {
    context.fillStyle = "#e9dcc8";
    context.font =
      'bold 42px "Noto Sans KR", "Apple SD Gothic Neo", sans-serif';
    context.fillText(author, width / 2, height * 0.9, usableWidth);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export async function mountBookshelf(
  canvas: HTMLCanvasElement,
  covers: readonly BookshelfCover[],
  signal: AbortSignal,
  openBook: (href: string) => void,
) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) throw new Error("BOOKSHELF_WEBGL_UNAVAILABLE");

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(-2, 2, 1, -1, 0.1, 30);
  camera.position.set(0, 2.04, 9);
  camera.lookAt(0, 0.82, 0);

  const textures: Texture[] = [];
  const materials: MeshLambertMaterial[] = [];
  const geometries: BoxGeometry[] = [];
  let animation: gsap.core.Timeline | undefined;
  let emphasis: gsap.core.Tween | undefined;
  let observer: IntersectionObserver | undefined;
  let sizes: ResizeObserver | undefined;
  let disposed = false;
  let visible = false;
  let settled = false;
  let shelfWidth = 3;
  let restingAngle = 1.05;
  let rowStart = 0;
  let active = -1;
  let opening = false;
  let pressed:
    | { index: number; x: number; y: number; pointerId: number; touch: boolean }
    | undefined;
  const gap = 0.075;
  const books: {
    mesh: Mesh;
    restHitArea: Mesh;
    width: number;
    depth: number;
    height: number;
    motion: { progress: number };
    pose: { focus: number; recede: number };
  }[] = [];
  const ray = new Raycaster();
  const pointer = new Vector2();

  function footprint({ width, depth }: { width: number; depth: number }) {
    return width * Math.cos(restingAngle) + depth * Math.sin(restingAngle);
  }

  function shouldDraw() {
    return visible && !disposed && !document.hidden;
  }
  function draw() {
    if (!shouldDraw()) return;
    let edge = rowStart;
    for (const [index, book] of books.entries()) {
      const extent = footprint(book);
      const destination = edge + extent / 2;
      edge += extent + gap;
      const progress = book.motion.progress;
      const entranceX = shelfWidth + book.width * 0.64;
      const tilt = 1 - progress;
      const { focus, recede } = book.pose;
      const focusScale = Math.max(
        1.12,
        Math.min(
          1.32,
          ((camera.top - camera.bottom) * 0.99) / (book.height + 0.12),
        ),
      );
      book.mesh.position.set(
        entranceX + (destination * (1 - focus * 0.24) - entranceX) * progress,
        book.height / 2 + tilt * 0.12 + focus * 0.25 - recede * 0.07,
        tilt * 0.24 + focus * 1.15 - recede * 0.55,
      );
      book.mesh.rotation.set(
        tilt * 0.08 - focus * 0.045,
        restingAngle -
          tilt * (0.54 + index * 0.025) -
          focus * (restingAngle - 0.085),
        -tilt * 0.12,
      );
      book.mesh.scale.setScalar(1 + focus * (focusScale - 1) - recede * 0.11);
    }
    renderer.render(scene, camera);
  }
  function bookAt(event: PointerEvent) {
    if (!shouldDraw()) return -1;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(
      books.map(({ mesh }) => mesh),
      false,
    )[0];
    if (hit) return books.findIndex(({ mesh }) => mesh === hit.object);
    // As the hovered book lifts away, keep its original spot live too.
    const current = books[active];
    return current && ray.intersectObject(current.restHitArea, false).length
      ? active
      : -1;
  }
  function focusBook(index: number, complete?: () => void) {
    if (index === active && !complete) return;
    active = index;
    if (index < 0) delete canvas.dataset.activeBook;
    else canvas.dataset.activeBook = String(index);
    emphasis?.kill();
    emphasis = gsap.to(
      books.map(({ pose }) => pose),
      {
        focus: (i: number) => Number(i === index),
        recede: (i: number) => Number(index >= 0 && i !== index),
        duration: 0.43,
        ease: "power3.out",
        onUpdate: draw,
        onComplete: () => complete?.(),
      },
    );
  }
  function hoverBook(event: PointerEvent) {
    if (!opening && event.pointerType === "mouse" && !event.buttons)
      focusBook(bookAt(event));
  }
  function leaveBook() {
    if (!opening) focusBook(-1);
  }
  function pressBook(event: PointerEvent) {
    if (opening || event.button !== 0 || !event.isPrimary) return;
    const index = bookAt(event);
    if (index >= 0) {
      const touch = event.pointerType === "touch";
      pressed = {
        index,
        x: event.clientX,
        y: event.clientY,
        pointerId: event.pointerId,
        touch,
      };
      if (touch) focusBook(index);
    }
  }
  function releaseBook(event: PointerEvent) {
    const start = pressed;
    pressed = undefined;
    if (!start || opening || start.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) {
      if (start.touch) focusBook(-1);
      return;
    }
    const cover = covers[start.index];
    if (!cover) return;
    opening = true;
    if (!start.touch) {
      openBook(cover.href);
      return;
    }
    canvas.dataset.bookOpening = "";
    if (active !== start.index)
      focusBook(start.index, () => openBook(cover.href));
    else if (emphasis && emphasis.progress() < 1)
      emphasis?.eventCallback("onComplete", () => openBook(cover.href));
    else openBook(cover.href);
  }
  function cancelPress() {
    if (pressed?.touch && !opening) focusBook(-1);
    pressed = undefined;
  }
  function updatePlayback() {
    if (shouldDraw()) {
      canvas.dataset.renderer = settled ? "settled" : "entering";
      animation?.resume();
      draw();
    } else {
      animation?.pause();
    }
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const aspect = width / height;
    // Wider frames show a little more of each front cover. Narrow frames
    // turn the books toward their spines so they still fill the shelf.
    restingAngle =
      1.17 - Math.min(1, Math.max(0, (aspect - 1.55) / 1.45)) * 0.24;
    const rowWidth =
      books.reduce((sum, book) => sum + footprint(book), 0) +
      gap * Math.max(0, books.length - 1);
    rowStart = -rowWidth / 2;
    let hitEdge = rowStart;
    for (const book of books) {
      const extent = footprint(book);
      book.restHitArea.position.set(hitEdge + extent / 2, book.height / 2, 0);
      book.restHitArea.rotation.y = restingAngle;
      book.restHitArea.updateMatrixWorld();
      hitEdge += extent + gap;
    }
    const halfHeight = Math.max(0.92, rowWidth / (2 * aspect * 0.92));
    shelfWidth = aspect * halfHeight;
    camera.left = -shelfWidth;
    camera.right = shelfWidth;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    const pixelRatio = Math.min(
      devicePixelRatio,
      1.35,
      1100 / width,
      450 / height,
    );
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    draw();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    delete canvas.dataset.shelfReady;
    delete canvas.dataset.activeBook;
    delete canvas.dataset.bookOpening;
    observer?.disconnect();
    sizes?.disconnect();
    animation?.kill();
    emphasis?.kill();
    canvas.removeEventListener("pointermove", hoverBook);
    canvas.removeEventListener("pointerleave", leaveBook);
    canvas.removeEventListener("pointerdown", pressBook);
    canvas.removeEventListener("pointerup", releaseBook);
    canvas.removeEventListener("pointercancel", cancelPress);
    canvas.removeEventListener("webglcontextlost", loseContext);
    document.removeEventListener("visibilitychange", updatePlayback);
    signal.removeEventListener("abort", dispose);
    for (const texture of textures) texture.dispose();
    for (const material of materials) material.dispose();
    for (const geometry of geometries) geometry.dispose();
    renderer.dispose();
  }
  function loseContext() {
    dispose();
    canvas.dataset.renderer = "fallback";
  }

  signal.addEventListener("abort", dispose, { once: true });
  canvas.addEventListener("webglcontextlost", loseContext, { once: true });
  try {
    const loader = new TextureLoader();
    const loaded = await Promise.allSettled(
      covers.map(({ src }) => loader.loadAsync(src)),
    );
    for (const result of loaded) {
      if (result.status !== "fulfilled") continue;
      if (disposed) result.value.dispose();
      else textures.push(result.value);
    }
    if (disposed) return;
    if (textures.length !== covers.length)
      throw new Error("BOOKSHELF_COVER_UNAVAILABLE");

    const light = new DirectionalLight("#fff0dc", 1.8);
    light.position.set(-2.5, 4, 5);
    scene.add(new AmbientLight("#e8e9ff", 1.3), light);

    const paper = new MeshLambertMaterial({ color: "#d8c8ab" });
    materials.push(paper);
    const coverTextures = [...textures];
    const dimensions = coverTextures.map((_, i) => ({
      height: [1.56, 1.45, 1.51, 1.59, 1.48][i % 5]!,
      depth: [0.45, 0.37, 0.42, 0.49, 0.39][i % 5]!,
    }));
    const entrance = gsap.timeline({
      paused: true,
      onUpdate: draw,
      onComplete: () => {
        settled = true;
        canvas.dataset.renderer = "settled";
      },
    });
    animation = entrance;

    coverTextures.forEach((cover, i) => {
      const { height, depth } = dimensions[i]!;
      const image = cover.image as HTMLImageElement;
      const width = (image.naturalWidth / image.naturalHeight) * height;
      cover.colorSpace = SRGBColorSpace;
      const spine = cover.clone();
      // Both maps share the same image. The spine takes only the center UV strip.
      spine.repeat.x = Math.min(1, depth / width);
      spine.offset.x = (1 - spine.repeat.x) / 2;
      spine.needsUpdate = true;
      textures.push(spine);

      const front = frontCoverTexture(image, covers[i]!);
      if (front) {
        front.anisotropy = Math.min(
          8,
          renderer.capabilities.getMaxAnisotropy(),
        );
        textures.push(front);
      }
      const artwork = new MeshLambertMaterial({ map: front ?? cover });
      const back = new MeshLambertMaterial({ map: cover });
      const binding = new MeshLambertMaterial({ map: spine });
      materials.push(artwork, back, binding);
      const shape = new BoxGeometry(width, height, depth);
      geometries.push(shape);
      // BoxGeometry uses right, left, top, bottom, front, back material order.
      const book = new Mesh(shape, [
        paper,
        binding,
        paper,
        paper,
        artwork,
        back,
      ]);
      const motion = { progress: 0 };
      books.push({
        mesh: book,
        restHitArea: book.clone(),
        width,
        depth,
        height,
        motion,
        pose: { focus: 0, recede: 0 },
      });
      scene.add(book);
      entrance.to(
        motion,
        { progress: 1, duration: 1.27, ease: "power1.out" },
        i * 0.205,
      );
    });

    observer = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting && entry.intersectionRatio >= 0.52;
        updatePlayback();
      },
      { threshold: [0, 0.52] },
    );
    sizes = new ResizeObserver(resize);
    resize();
    canvas.dataset.shelfReady = "";
    observer.observe(canvas);
    sizes.observe(canvas);
    canvas.addEventListener("pointermove", hoverBook);
    canvas.addEventListener("pointerleave", leaveBook);
    canvas.addEventListener("pointerdown", pressBook);
    canvas.addEventListener("pointerup", releaseBook);
    canvas.addEventListener("pointercancel", cancelPress);
    document.addEventListener("visibilitychange", updatePlayback);
  } catch (error) {
    dispose();
    throw error;
  }
}
