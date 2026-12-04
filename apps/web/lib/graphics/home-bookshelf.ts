import { gsap } from "gsap";
import {
  AmbientLight,
  Box3,
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Texture,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type BookshelfCover = {
  src: string;
  title: string;
  author?: string;
  href: string;
  anchor?: string;
  linkLabel?: string;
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
  canvas.width = Math.max(768, image.naturalWidth);
  canvas.height = Math.round(
    (canvas.width * image.naturalHeight) / image.naturalWidth,
  );
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  const { width, height } = canvas;
  context.drawImage(image, 0, 0, width, height);

  const shade = context.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "rgba(8, 14, 18, .15)");
  shade.addColorStop(0.54, "rgba(8, 14, 18, .08)");
  shade.addColorStop(1, "rgba(8, 14, 18, .79)");
  context.fillStyle = shade;
  context.fillRect(0, 0, width, height);
  context.textAlign = "center";
  context.textBaseline = "middle";
  const usableWidth = width * 0.84;
  const titleSize = Math.round(width * 0.125);
  context.shadowColor = "#0d1019";
  context.shadowBlur = width * 0.017;
  context.shadowOffsetY = width * 0.004;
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
    context.font = `bold ${Math.round(width * 0.082)}px "Noto Sans KR", "Apple SD Gothic Neo", sans-serif`;
    context.fillText(author, width / 2, height * 0.9, usableWidth);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function spineLettering(
  { title, author }: BookshelfCover,
  height: number,
  width: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = Math.round((canvas.width * height) / width);
  const context = canvas.getContext("2d");
  if (!context) return undefined;

  const letters = Array.from(title.trim());
  const rowCount = letters.reduce(
    (rows, letter) => rows + (/\s/u.test(letter) ? 0.45 : 1),
    0,
  );
  const size = Math.floor(
    Math.min(canvas.width * 0.49, (canvas.height * 0.7) / (rowCount * 1.16)),
  );
  const center = canvas.width / 2;
  let y = canvas.height * 0.085 + size / 2;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#f3e7d0";
  context.font = `bold ${size}px "Noto Serif KR", "AppleMyungjo", Batang, serif`;
  for (const letter of letters) {
    const space = /\s/u.test(letter);
    if (!space) context.fillText(letter, center, y, canvas.width * 0.82);
    y += size * 1.16 * (space ? 0.45 : 1);
  }

  if (author) {
    context.font = `bold ${Math.round(canvas.width * 0.26)}px "Noto Sans KR", "Apple SD Gothic Neo", sans-serif`;
    context.fillText(
      author,
      center,
      canvas.height * 0.918,
      canvas.width * 0.84,
    );
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function pageEdgeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  const { width, height } = canvas;
  const paper = context.createLinearGradient(0, 0, 0, height);
  paper.addColorStop(0, "#d1bf9e");
  paper.addColorStop(0.14, "#eee2c8");
  paper.addColorStop(0.72, "#f3e7ce");
  paper.addColorStop(1, "#cbb896");
  context.fillStyle = paper;
  context.fillRect(0, 0, width, height);

  for (let y = 2, index = 0; y < height; y += 3 + (index++ % 3)) {
    context.fillStyle =
      index % 6 === 0 ? "rgba(98,73,49,.35)" : "rgba(106,82,54,.17)";
    context.fillRect(0, y, width, index % 6 === 0 ? 1.5 : 0.6);
    context.fillStyle = "rgba(255,250,228,.42)";
    context.fillRect((index * 17) % 50, y + 1.6, width, 0.6);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function contactShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 63);
  gradient.addColorStop(0, "#221914");
  gradient.addColorStop(0.35, "rgba(34,25,20,.78)");
  gradient.addColorStop(1, "rgba(34,25,20,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export async function mountBookshelf(
  canvas: HTMLCanvasElement,
  covers: readonly BookshelfCover[],
  signal: AbortSignal,
  openBook: (href: string) => void,
  prepareBook: (href: string) => void,
  turnLastPage: () => void,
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
  camera.updateMatrixWorld();

  const textures: Texture[] = [];
  const materials: Material[] = [];
  const geometries: BufferGeometry[] = [];
  let emphasis: gsap.core.Tween | undefined;
  let openingMotion: gsap.core.Timeline | undefined;
  let observer: IntersectionObserver | undefined;
  let sizes: ResizeObserver | undefined;
  let disposed = false;
  let visible = false;
  let restingAngle = 1.05;
  let rowStart = 0;
  let active = -1;
  let activeEnlargement = 0.5;
  let openingHref: string | undefined;
  const openingPose = { approach: 0, spread: 0 };
  let pressed:
    | { index: number; x: number; y: number; pointerId: number; touch: boolean }
    | undefined;
  const gap = 0.075;
  const turningPageCount = 6;
  const books: {
    mesh: Mesh;
    frontHinge: Group;
    flyleaf: Mesh;
    firstPage: Mesh;
    turningPages: Mesh<PlaneGeometry, MeshLambertMaterial>[];
    restHitArea: Mesh;
    shadow: Mesh<PlaneGeometry, MeshBasicMaterial> | undefined;
    width: number;
    depth: number;
    layoutDepth: number;
    height: number;
    pose: { focus: number; recede: number; enlargement: number };
  }[] = [];
  const ray = new Raycaster();
  const pointer = new Vector2();
  const viewFromBook = new Matrix4();
  const bookBounds = new Box3();
  const coverBounds = new Box3();
  const viewFromCover = new Matrix4();

  function footprint({
    width,
    layoutDepth,
  }: {
    width: number;
    layoutDepth: number;
  }) {
    // Frame the original shelf footprint so thinning a book does not zoom the view.
    return (
      width * Math.cos(restingAngle) + layoutDepth * Math.sin(restingAngle)
    );
  }

  function fitBook(
    {
      mesh,
      frontHinge,
      turningPages,
      width,
      height,
      depth,
    }: (typeof books)[number],
    spread: number,
  ) {
    mesh.updateMatrix();
    viewFromBook.multiplyMatrices(camera.matrixWorldInverse, mesh.matrix);
    bookBounds.min.set(-width / 2 - 0.002, -height / 2, -depth / 2);
    bookBounds.max.set(width / 2, height / 2, depth / 2);
    bookBounds.applyMatrix4(viewFromBook);
    if (spread) {
      frontHinge.updateMatrix();
      viewFromCover.multiplyMatrices(viewFromBook, frontHinge.matrix);
      coverBounds.min.set(0, -height / 2, -0.014);
      coverBounds.max.set(width, height / 2, 0.014);
      bookBounds.union(coverBounds.applyMatrix4(viewFromCover));
      for (const page of turningPages) {
        const bounds = page.geometry.boundingBox;
        if (!page.visible || !bounds) continue;
        page.updateMatrix();
        viewFromCover.multiplyMatrices(viewFromBook, page.matrix);
        bookBounds.union(coverBounds.copy(bounds).applyMatrix4(viewFromCover));
      }
    }

    const padding = (camera.top - camera.bottom) * 0.024;
    const top = camera.top - padding;
    const bottom = camera.bottom + padding;
    const available = top - bottom;
    const span = bookBounds.max.y - bookBounds.min.y;
    const fit = Math.min(
      1,
      available / span,
      spread
        ? ((camera.right - camera.left) * 0.92) /
            (bookBounds.max.x - bookBounds.min.x)
        : 1,
    );
    const center = viewFromBook.elements[13]!;

    // Preserve the selected size when shifting is sufficient.
    if (fit < 1) mesh.scale.multiplyScalar(fit);
    const upper = center + (bookBounds.max.y - center) * fit;
    const lower = center + (bookBounds.min.y - center) * fit;
    const offset = Math.max(0, bottom - lower) - Math.max(0, upper - top);
    mesh.position.y += offset / camera.matrixWorldInverse.elements[5]!;
    if (spread) {
      const halfWidth = camera.right * 0.92;
      const centerX = mesh.position.x;
      const right = centerX + (bookBounds.max.x - centerX) * fit;
      const left = centerX + (bookBounds.min.x - centerX) * fit;
      mesh.position.x +=
        Math.max(0, -halfWidth - left) - Math.max(0, right - halfWidth);
    }
  }

  function shouldDraw() {
    return visible && !disposed && !document.hidden;
  }
  function draw() {
    if (!shouldDraw()) return;
    let edge = rowStart;
    for (const book of books) {
      const extent = footprint(book);
      const destination = edge + extent / 2;
      edge += extent + gap;
      const { focus, recede, enlargement } = book.pose;
      const focusScale = Math.max(
        1.12,
        Math.min(
          1.32,
          ((camera.top - camera.bottom) * 0.99) / (book.height + 0.12),
        ),
      );
      book.mesh.position.set(
        destination * (1 - focus * 0.24),
        book.height / 2 + focus * 0.25 - recede * 0.07,
        focus * 0.575 - recede * 0.55,
      );
      book.mesh.rotation.set(
        -focus * 0.045,
        restingAngle - focus * (restingAngle - 0.085),
        0,
      );
      book.mesh.scale.setScalar(
        1 + enlargement * (focusScale - 1) - recede * 0.11,
      );
      const selected = openingHref && book === books[active];
      const spread = selected ? openingPose.spread : 0;
      if (selected) {
        const { approach } = openingPose;
        book.mesh.position.x *= 1 - approach;
        book.mesh.position.x += book.width * 0.42 * spread;
        book.mesh.position.z += 1.6 * approach;
        book.mesh.rotation.x -= 0.13 * approach;
        book.mesh.rotation.y *= 1 - approach;
        book.mesh.scale.multiplyScalar(1 + 0.18 * approach);
      }
      book.frontHinge.rotation.y = -Math.PI * 0.91 * spread;
      book.flyleaf.visible = spread > 0;
      book.firstPage.visible = spread > 0;
      if (focus > 0 || selected) fitBook(book, spread);
      if (book.shadow) {
        const { x, z } = book.mesh.position;
        book.shadow.position.set(x + 0.025, -0.02, z + 0.045);
        book.shadow.rotation.z = book.mesh.rotation.y;
        book.shadow.scale.set(book.width * 1.14, book.depth * 2.8, 1);
        book.shadow.material.opacity = 0.24 - focus * 0.075;
      }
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
    const hit = ray
      .intersectObjects(
        books.map(({ mesh }) => mesh),
        true,
      )
      .find(({ object }) => object.visible);
    if (hit)
      return books.findIndex(
        ({ mesh }) =>
          mesh === hit.object ||
          mesh === hit.object.parent ||
          mesh === hit.object.parent?.parent,
      );
    // As the hovered book lifts away, keep its original spot live too.
    const current = books[active];
    return current && ray.intersectObject(current.restHitArea, false).length
      ? active
      : -1;
  }
  function focusBook(index: number, enlargement = 0.5) {
    if (index === active && enlargement === activeEnlargement) return;
    active = index;
    activeEnlargement = enlargement;
    if (index < 0) delete canvas.dataset.activeBook;
    else canvas.dataset.activeBook = String(index);
    emphasis?.kill();
    emphasis = gsap.to(
      books.map(({ pose }) => pose),
      {
        focus: (i: number) => Number(i === index),
        enlargement: (i: number) => (i === index ? enlargement : 0),
        recede: (i: number) => Number(index >= 0 && i !== index),
        duration: 0.43,
        ease: "power3.out",
        onUpdate: draw,
      },
    );
  }
  function hoverBook(event: PointerEvent) {
    if (!openingHref && event.pointerType === "mouse" && !event.buttons)
      focusBook(bookAt(event));
  }
  function leaveBook() {
    if (!openingHref) focusBook(-1);
  }
  function pressBook(event: PointerEvent) {
    if (openingHref || event.button !== 0 || !event.isPrimary) return;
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
      if (touch) focusBook(index, 1);
    }
  }
  function releaseBook(event: PointerEvent) {
    const start = pressed;
    pressed = undefined;
    if (!start || openingHref || start.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) {
      if (start.touch) focusBook(-1);
      return;
    }
    const cover = covers[start.index];
    const book = books[start.index];
    if (!cover || !book) return;
    openingHref = cover.href;
    prepareBook(cover.href);
    focusBook(start.index, 1);
    canvas.dataset.bookOpening = "";
    const timeline = gsap.timeline({
      onUpdate: draw,
      onComplete: () => openBook(cover.href),
    });
    openingMotion = timeline;
    timeline
      .to(openingPose, { approach: 1, duration: 0.3, ease: "power2.out" })
      .to(
        openingPose,
        {
          spread: 1,
          duration: 0.42,
          ease: "power2.inOut",
          onStart: () => {
            canvas.dataset.bookSpreading = "";
          },
        },
        0.25,
      );
    book.turningPages.forEach((page, index) => {
      timeline.to(
        page.rotation,
        {
          y: -Math.PI * 0.9,
          duration: 0.29,
          ease: "sine.inOut",
          onStart: () => {
            page.visible = true;
            canvas.dataset.bookRiffling = "";
            if (index === book.turningPages.length - 1) turnLastPage();
          },
          onComplete: () => {
            page.visible = false;
          },
        },
        0.46 + index * 0.068,
      );
    });
  }
  function cancelPress() {
    if (pressed?.touch && !openingHref) focusBook(-1);
    pressed = undefined;
  }
  function updatePlayback() {
    if (shouldDraw()) {
      draw();
      canvas.dataset.renderer = "settled";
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
    const shelfWidth = aspect * halfHeight;
    camera.left = -shelfWidth;
    camera.right = shelfWidth;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    const pixelRatio = Math.min(
      devicePixelRatio,
      width <= 640 ? 1.8 : 1.55,
      1650 / width,
      700 / height,
    );
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    draw();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    delete canvas.dataset.activeBook;
    delete canvas.dataset.bookOpening;
    delete canvas.dataset.bookSpreading;
    delete canvas.dataset.bookRiffling;
    observer?.disconnect();
    sizes?.disconnect();
    emphasis?.kill();
    openingMotion?.kill();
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
    const pending = openingMotion?.isActive() && openingHref;
    dispose();
    canvas.dataset.renderer = "fallback";
    if (pending) openBook(pending);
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

    const coverTextures = [...textures];
    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const shadowMap = contactShadowTexture();
    const shadowGeometry = shadowMap ? new PlaneGeometry(1, 1) : undefined;
    if (shadowMap && shadowGeometry) {
      textures.push(shadowMap);
      geometries.push(shadowGeometry);
    }
    const pages = pageEdgeTexture();
    const sidePages = pages?.clone();
    if (pages && sidePages) {
      pages.anisotropy = anisotropy;
      sidePages.anisotropy = anisotropy;
      sidePages.center.set(0.5, 0.5);
      sidePages.rotation = Math.PI / 2;
      sidePages.needsUpdate = true;
      textures.push(pages, sidePages);
    }
    const paper = new MeshLambertMaterial({
      color: "#f1e5d0",
      map: pages ?? null,
    });
    const foreEdge = new MeshLambertMaterial({
      color: "#f1e5d0",
      map: sidePages ?? null,
    });
    const openPaper = new MeshLambertMaterial({ color: "#fff5e3" });
    const turningPaper = ["#fff8ea", "#e9d8bc"].map(
      (color) => new MeshLambertMaterial({ color, side: DoubleSide }),
    );
    materials.push(paper, foreEdge, openPaper, ...turningPaper);
    const dimensions = coverTextures.map((_, i) => ({
      height: [1.56, 1.45, 1.51, 1.59, 1.48][i % 5]!,
      depth: [0.45, 0.37, 0.42, 0.49, 0.39][i % 5]!,
    }));
    coverTextures.forEach((cover, i) => {
      const { height, depth: layoutDepth } = dimensions[i]!;
      const depth = layoutDepth * 0.8;
      const image = cover.image as HTMLImageElement;
      const width = (image.naturalWidth / image.naturalHeight) * height;
      cover.colorSpace = SRGBColorSpace;
      cover.anisotropy = anisotropy;

      const front = frontCoverTexture(image, covers[i]!);
      if (front) {
        front.anisotropy = anisotropy;
        textures.push(front);
      }
      const artwork = new MeshBasicMaterial({ map: front ?? cover });
      const back = new MeshBasicMaterial({ map: cover });
      const bindingColors = [
        "#3e2726",
        "#30374a",
        "#4b3831",
        "#3c483b",
        "#394052",
      ];
      const binding = new MeshLambertMaterial({
        color: bindingColors[i % bindingColors.length]!,
      });
      materials.push(artwork, back, binding);
      const boardThickness = 0.024;
      const pageBlock = new BoxGeometry(
        width - 0.035,
        height - 0.054,
        depth - boardThickness * 2,
      );
      const board = new RoundedBoxGeometry(
        width,
        height,
        boardThickness,
        1,
        0.007,
      );
      const spine = new RoundedBoxGeometry(
        0.12,
        height,
        depth - 0.01,
        2,
        0.035,
      );
      geometries.push(pageBlock, board, spine);
      // Each hard cover wraps a recessed paper block. The spine is solid binding.
      const book = new Mesh(pageBlock, [
        foreEdge,
        binding,
        paper,
        paper,
        paper,
        paper,
      ]);
      const frontBoard = new Mesh(board, [
        binding,
        binding,
        binding,
        binding,
        artwork,
        binding,
      ]);
      const frontHinge = new Group();
      frontHinge.position.set(-width / 2, 0, (depth - boardThickness) / 2);
      frontBoard.position.x = width / 2;
      const leafGeometry = new PlaneGeometry(width - 0.055, height - 0.07);
      const flyleaf = new Mesh(leafGeometry, openPaper);
      flyleaf.position.set(width / 2, 0, -boardThickness / 2 - 0.001);
      flyleaf.rotation.y = Math.PI;
      flyleaf.visible = false;
      const firstPage = new Mesh(leafGeometry, openPaper);
      firstPage.position.z = depth / 2 - boardThickness + 0.001;
      firstPage.visible = false;
      frontHinge.add(frontBoard, flyleaf);
      geometries.push(leafGeometry);
      const backBoard = new Mesh(board, [
        binding,
        binding,
        binding,
        binding,
        binding,
        back,
      ]);
      const spineBoard = new Mesh(spine, binding);
      backBoard.position.z = -frontHinge.position.z;
      spineBoard.position.x = (0.12 - width) / 2;
      book.add(frontHinge, backBoard, spineBoard, firstPage);

      const sheetWidth = width - 0.065;
      const sheet = new PlaneGeometry(sheetWidth, height - 0.08, 12, 4);
      sheet.translate(sheetWidth / 2, 0, 0);
      const vertices = sheet.attributes.position!;
      for (let vertex = 0; vertex < vertices.count; vertex += 1) {
        const t = vertices.getX(vertex) / sheetWidth;
        const flex = 1 + (vertices.getY(vertex) / height) * 0.5;
        vertices.setZ(vertex, Math.sin(t * Math.PI) * sheetWidth * 0.14 * flex);
      }
      sheet.computeVertexNormals();
      sheet.computeBoundingBox();
      geometries.push(sheet);
      const turningPages = Array.from(
        { length: turningPageCount },
        (_, index) => {
          const page = new Mesh(
            sheet,
            turningPaper[index % turningPaper.length]!,
          );
          page.position.set(
            -width / 2 + 0.033,
            0,
            firstPage.position.z + 0.004 * (turningPageCount - index),
          );
          page.visible = false;
          book.add(page);
          return page;
        },
      );

      const labelWidth = depth - 0.082;
      const label = spineLettering(covers[i]!, height, labelWidth);
      if (label) {
        label.anisotropy = anisotropy;
        const lettering = new MeshBasicMaterial({
          map: label,
          transparent: true,
          alphaTest: 0.08,
          depthWrite: false,
        });
        const face = new PlaneGeometry(labelWidth, height);
        const print = new Mesh(face, lettering);
        print.rotation.y = -Math.PI / 2;
        print.position.x = -width / 2 - 0.001;
        book.add(print);
        textures.push(label);
        materials.push(lettering);
        geometries.push(face);
      }
      let shadow: Mesh<PlaneGeometry, MeshBasicMaterial> | undefined;
      if (shadowMap && shadowGeometry) {
        const material = new MeshBasicMaterial({
          map: shadowMap,
          transparent: true,
          depthWrite: false,
        });
        materials.push(material);
        shadow = new Mesh(shadowGeometry, material);
        shadow.rotation.x = -Math.PI / 2;
        scene.add(shadow);
      }
      books.push({
        mesh: book,
        frontHinge,
        flyleaf,
        firstPage,
        turningPages,
        restHitArea: book.clone(false),
        shadow,
        width,
        depth,
        layoutDepth,
        height,
        pose: { focus: 0, recede: 0, enlargement: 0 },
      });
      scene.add(book);
    });

    observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      updatePlayback();
    });
    sizes = new ResizeObserver(resize);
    resize();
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
