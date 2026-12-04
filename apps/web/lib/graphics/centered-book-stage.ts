import { gsap } from "gsap";
import {
  Light,
  OrthographicCamera,
  Quaternion,
  Scene,
  type Mesh,
  type WebGLRenderer,
} from "three";

export function centerShelfBook(
  canvas: HTMLCanvasElement,
  renderer: WebGLRenderer,
  shelfScene: Scene,
  shelfCamera: OrthographicCamera,
  book: {
    mesh: Mesh;
    shadow?: Mesh | undefined;
    width: number;
    height: number;
  },
) {
  const shelf = canvas.parentElement!;
  const snapshot = document.createElement("canvas");
  const picture = snapshot.getContext("2d");
  if (!picture) return;

  const origin = book.mesh.position.clone().project(shelfCamera);
  const shelfHeight = canvas.getBoundingClientRect().height;
  const originScale =
    (book.mesh.scale.x * shelfHeight) / (shelfCamera.top - shelfCamera.bottom);
  const originRotation = shelfCamera.quaternion
    .clone()
    .invert()
    .multiply(book.mesh.quaternion);
  const facingForward = new Quaternion();
  const viewport = window.visualViewport;
  const stage = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 3000);
  camera.position.z = 1500;
  for (const light of shelfScene.children) {
    if (light instanceof Light) stage.add(light.clone());
  }

  snapshot.width = canvas.width;
  snapshot.height = canvas.height;
  snapshot.className = "home-bookshelf-snapshot";
  snapshot.setAttribute("aria-hidden", "true");
  stage.add(book.mesh);
  book.shadow?.removeFromParent();
  renderer.render(shelfScene, shelfCamera);
  picture.drawImage(canvas, 0, 0);
  canvas.before(snapshot);
  canvas.dataset.bookStage = "";

  const progress = { approach: 0, spread: 0 };
  const zoom = { value: 0 };
  let zoomTween: gsap.core.Tween | undefined;
  let width = 0;
  let height = 0;
  let left = 0;
  let top = 0;

  function draw() {
    if (!width || !height || document.hidden) return;
    const { approach, spread } = progress;
    const scale = originScale + (zoom.value - originScale) * approach;
    const angle = Math.PI * 0.91 * spread;
    // The cover eventually extends left of the spine. Keep the full spread centered.
    const spreadOffset =
      (Math.max(0, -Math.cos(angle)) * book.width * scale) / 2;
    book.mesh.position.set(spreadOffset, 0, 0);
    if (approach < 1) {
      const slot = shelf.getBoundingClientRect();
      const x =
        slot.left + ((origin.x + 1) * slot.width) / 2 - left - width / 2;
      const y =
        top + height / 2 - slot.top - ((1 - origin.y) * slot.height) / 2;
      book.mesh.position.x += x * (1 - approach);
      book.mesh.position.y = y * (1 - approach);
    }
    book.mesh.scale.setScalar(scale);
    book.mesh.quaternion.slerpQuaternions(
      originRotation,
      facingForward,
      approach,
    );
    renderer.render(stage, camera);
  }

  function resize() {
    left = viewport?.offsetLeft ?? 0;
    top = viewport?.offsetTop ?? 0;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${top}px`;
    const nextWidth = viewport?.width ?? window.innerWidth;
    const nextHeight = viewport?.height ?? window.innerHeight;
    if (nextWidth === width && nextHeight === height) {
      draw();
      return;
    }
    width = nextWidth;
    height = nextHeight;
    if (!width || !height) return;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.8, 1800 / Math.max(width, height)),
    );
    renderer.setSize(width, height, false);

    const spreadWidth = 2 * book.width + 0.04;
    const spreadHeight = book.height + 0.05;
    const target = Math.min(
      680 / spreadWidth,
      560 / spreadHeight,
      (width * 0.88) / spreadWidth,
      (height * 0.84) / spreadHeight,
    );
    const safeLimit = Math.min(
      (width * 0.96) / spreadWidth,
      (height * 0.96) / spreadHeight,
    );
    zoomTween?.kill();
    zoom.value = zoom.value ? Math.min(zoom.value, safeLimit) : target;
    zoomTween = gsap.to(zoom, {
      value: target,
      duration: 0.16,
      ease: "power2.out",
      onUpdate: draw,
    });
    draw();
  }

  resize();
  window.addEventListener("resize", resize);
  viewport?.addEventListener("resize", resize);
  viewport?.addEventListener("scroll", resize);

  return {
    progress,
    draw,
    dispose() {
      zoomTween?.kill();
      window.removeEventListener("resize", resize);
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
      snapshot.remove();
      delete canvas.dataset.bookStage;
      for (const name of ["left", "top", "width", "height"])
        canvas.style.removeProperty(name);
      stage.clear();
    },
  };
}
