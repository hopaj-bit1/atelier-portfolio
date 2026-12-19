import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ThemeId } from '../data/portfolio';

interface LuxuryShaderBackdropProps {
  theme: ThemeId;
  slideIndex: number;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uSlide;
  uniform vec3 uBase;
  uniform vec3 uGold;
  uniform vec3 uAmber;
  uniform float uIntensity;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 1.92;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.14;

    // Gentle liquid-silk domain warping reacting to slide & pointer
    vec2 p = uv * vec2(2.3, 1.7) + vec2(uSlide * 0.55, 0.0);
    vec2 q = vec2(
      fbm(p + vec2(t, t * 0.45)),
      fbm(p + vec2(-t * 0.6, t * 0.8) + 4.2)
    );
    float silk = fbm(p + q * 1.35 + (uMouse - 0.5) * 0.35);

    // Sculpted satin caustic ribbons
    float ribbon = smoothstep(0.42, 0.78, silk);
    float highlight = pow(smoothstep(0.56, 0.86, silk), 2.2);

    // Soft spotlight anchored toward visual side + cursor follow
    vec2 lightPos = mix(vec2(0.74, 0.56), uMouse, 0.28);
    float spot = exp(-length((uv - lightPos) * vec2(1.25, 1.0)) * 2.1);

    vec3 col = uBase;
    col = mix(col, uAmber, ribbon * spot * 0.42 * uIntensity);
    col = mix(col, uGold, highlight * (0.28 + spot * 0.55) * uIntensity);

    // Whisper-fine film grain for editorial depth (prevents gradient banding)
    float grain = (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.016;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const THEME_PALETTES: Record<ThemeId, { base: string; gold: string; amber: string; intensity: number }> = {
  obsidian: { base: '#0B0908', gold: '#D8B77C', amber: '#B66B37', intensity: 0.72 },
  amber: { base: '#160F0B', gold: '#E2BF84', amber: '#CC7C44', intensity: 0.88 },
  ivory: { base: '#FBF8F3', gold: '#E5CEAA', amber: '#E5B489', intensity: 0.52 },
};

export function LuxuryShaderBackdrop({ theme, slideIndex }: LuxuryShaderBackdropProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef({
    base: new THREE.Color(THEME_PALETTES[theme].base),
    gold: new THREE.Color(THEME_PALETTES[theme].gold),
    amber: new THREE.Color(THEME_PALETTES[theme].amber),
    intensity: THEME_PALETTES[theme].intensity,
    slide: slideIndex,
  });

  useEffect(() => {
    const pal = THEME_PALETTES[theme];
    targetRef.current.base.set(pal.base);
    targetRef.current.gold.set(pal.gold);
    targetRef.current.amber.set(pal.amber);
    targetRef.current.intensity = pal.intensity;
    targetRef.current.slide = slideIndex;
  }, [theme, slideIndex]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    // On mobile/touch devices, skip the 2nd WebGL context so the 3D watch runs at locked 60 FPS
    const isMobile = window.matchMedia('(max-width: 1024px), (pointer: coarse)').matches;
    if (isMobile) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
    } catch {
      return;
    }

    renderer.setPixelRatio(1);
    renderer.setSize(window.innerWidth, window.innerHeight);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.7, 0.5) },
      uSlide: { value: targetRef.current.slide },
      uBase: { value: targetRef.current.base.clone() },
      uGold: { value: targetRef.current.gold.clone() },
      uAmber: { value: targetRef.current.amber.clone() },
      uIntensity: { value: targetRef.current.intensity },
    };

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms,
        depthWrite: false,
        depthTest: false,
      })
    );
    scene.add(mesh);

    const mouseTarget = new THREE.Vector2(0.72, 0.55);
    const onMove = (e: PointerEvent) => {
      mouseTarget.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
    };
    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!reducedMotion) {
        uniforms.uTime.value += dt;
      }
      const damp = 1 - Math.exp(-3.6 * dt);
      uniforms.uMouse.value.lerp(mouseTarget, damp);
      uniforms.uSlide.value = THREE.MathUtils.lerp(uniforms.uSlide.value, targetRef.current.slide, damp);
      uniforms.uBase.value.lerp(targetRef.current.base, damp);
      uniforms.uGold.value.lerp(targetRef.current.gold, damp);
      uniforms.uAmber.value.lerp(targetRef.current.amber, damp);
      uniforms.uIntensity.value = THREE.MathUtils.lerp(
        uniforms.uIntensity.value,
        targetRef.current.intensity,
        damp
      );
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      mesh.geometry.dispose();
      (mesh.material as THREE.ShaderMaterial).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} className="webgl-backdrop" aria-hidden="true" />;
}
