import * as THREE from 'three';
import type { GameState } from '../game';

export interface SceneHandle {
  /** Redraw to match the game state. */
  update(state: GameState): void;
  dispose(): void;
}

/** Draws the site into `host`. Throws if WebGL is unavailable. */
export function createScene(host: HTMLElement): SceneHandle {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(9, 7, 9);
  camera.lookAt(0, 0, 0);

  // Empty plot; buildings arrive when the existing game is ported.
  const geometry = new THREE.BoxGeometry(6, 0.3, 6);
  const material = new THREE.MeshBasicMaterial({ color: '#d8cfb8' });
  const edges = new THREE.EdgesGeometry(geometry);
  const ink = new THREE.LineBasicMaterial({ color: '#33372f' });
  scene.add(new THREE.Mesh(geometry, material), new THREE.LineSegments(edges, ink));

  const render = () => renderer.render(scene, camera);
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    // Pull the camera back on narrow screens so the whole plot stays visible.
    camera.zoom = Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  return {
    update: render,
    dispose() {
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      edges.dispose();
      ink.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
