"use client";

import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import * as THREE from "three";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LuminaSlideItem {
  title: string;
  description: string;
  media: string;
  badge?: string;
  year?: string;
  link?: string;
  linkLabel?: string;
}

export interface LuminaInteractiveListProps {
  slides?: LuminaSlideItem[];
  autoSlideSpeed?: number;
  transitionDuration?: number;
  className?: string;
}

const DEFAULT_SLIDES: LuminaSlideItem[] = [
  {
    year: "2020",
    badge: "Award · Coimbatore",
    title: "Award for Multidisciplinary Expertise",
    description:
      "Award for Multidisciplinary Expertise from Anantha Kalpha Organisation, Coimbatore.",
    media: "/uploads/custom/1796486438983-5d014e56d38e-8840.jpg",
    link: "/about#founder",
    linkLabel: "View Founder Profile",
  },
  {
    year: "2021",
    badge: "Title · Tamil Nadu",
    title: "Yogachariya Title Award",
    description: "Yogachariya title award from Tamil Nadu Yogasana Association.",
    media:
      "/uploads/custom/1796394246112-286833a5d057-whatsapp-image-2026-12-04-at-7-14-29-pm.jpg",
    link: "/about#founder",
    linkLabel: "View Founder Profile",
  },
  {
    year: "2022",
    badge: "Record Recognition",
    title: "All India Book of Records — Moon Salutations",
    description:
      "All India Book of Records recognition for team participation in the most Moon Salutations in one hour without a break.",
    media:
      "/uploads/custom/1796394246188-70bbe64c467b-whatsapp-image-2026-12-04-at-7-14-46-pm.jpg",
    link: "/about#founder",
    linkLabel: "View Founder Profile",
  },
  {
    year: "2023",
    badge: "Record Recognition",
    title: "Nova World Book of Records — 108 & 216 Sun Salutations",
    description:
      "Nova World Book of Records recognition for 108 Sun Salutations virtually and a team performance of 216 Sun Salutations virtually.",
    media:
      "/uploads/custom/1796394246257-1160c321bf1e-whatsapp-image-2026-12-04-at-7-15-17-pm.jpg",
    link: "/about#founder",
    linkLabel: "View Founder Profile",
  },
  {
    year: "2024",
    badge: "Championship · Trichy",
    title: "5th Tamil Nadu Sports Yogasana Championship",
    description:
      "Second place in the 5th Tamil Nadu Sports Yogasana Championship, Trichy.",
    media:
      "/uploads/custom/1796394246327-a412b95adf6c-whatsapp-image-2026-12-04-at-7-15-36-pm.jpg",
    link: "/about#founder",
    linkLabel: "View Founder Profile",
  },
  {
    year: "2026",
    badge: "Lifetime Honour · Trichy",
    title: "Lifetime Achievement Award",
    description:
      "Lifetime Achievement Award from Tamil Nadu Yoga Masters Association and Kalaikovil Yogalaya, Trichy.",
    media:
      "/uploads/custom/1796394246454-c22f25a6d83d-whatsapp-image-2026-12-04-at-7-16-18-pm.jpg",
    link: "/about#founder",
    linkLabel: "View Founder Profile",
  },
];

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture1, uTexture2;
  uniform float uProgress;
  uniform vec2 uResolution, uTexture1Size, uTexture2Size;
  uniform float uGlobalIntensity, uSpeedMultiplier, uDistortionStrength;
  uniform float uGlassRefractionStrength, uGlassChromaticAberration, uGlassBubbleClarity, uGlassEdgeGlow, uGlassLiquidFlow;
  varying vec2 vUv;

  vec2 getCoverUV(vec2 uv, vec2 textureSize) {
    vec2 s = uResolution / max(textureSize, vec2(1.0));
    float scale = max(s.x, s.y);
    vec2 scaledSize = textureSize * scale;
    vec2 offset = (uResolution - scaledSize) * 0.5;
    return (uv * uResolution - offset) / scaledSize;
  }

  vec4 glassEffect(vec2 uv, float progress) {
    float time = progress * 5.0 * uSpeedMultiplier;
    vec2 uv1 = getCoverUV(uv, uTexture1Size);
    vec2 uv2 = getCoverUV(uv, uTexture2Size);
    float maxR = length(uResolution) * 0.85;
    float br = progress * maxR;
    vec2 p = uv * uResolution;
    vec2 c = uResolution * 0.5;
    float d = length(p - c);
    float nd = d / max(br, 0.001);
    float param = smoothstep(br + 3.0, br - 3.0, d);
    vec4 img;
    if (param > 0.0) {
      float ro = 0.08 * uGlassRefractionStrength * uDistortionStrength * uGlobalIntensity * pow(smoothstep(0.3 * uGlassBubbleClarity, 1.0, nd), 1.5);
      vec2 dir = (d > 0.0) ? (p - c) / d : vec2(0.0);
      vec2 distUV = uv2 - dir * ro;
      distUV += vec2(sin(time + nd * 10.0), cos(time * 0.8 + nd * 8.0)) * 0.015 * uGlassLiquidFlow * uSpeedMultiplier * nd * param;
      float ca = 0.02 * uGlassChromaticAberration * uGlobalIntensity * pow(smoothstep(0.3, 1.0, nd), 1.2);
      img = vec4(
        texture2D(uTexture2, distUV + dir * ca * 1.2).r,
        texture2D(uTexture2, distUV + dir * ca * 0.2).g,
        texture2D(uTexture2, distUV - dir * ca * 0.8).b,
        1.0
      );
      if (uGlassEdgeGlow > 0.0) {
        float rim = smoothstep(0.95, 1.0, nd) * (1.0 - smoothstep(1.0, 1.01, nd));
        img.rgb += rim * 0.08 * uGlassEdgeGlow * uGlobalIntensity;
      }
    } else {
      img = texture2D(uTexture2, uv2);
    }
    vec4 oldImg = texture2D(uTexture1, uv1);
    if (progress > 0.95) {
      img = mix(img, texture2D(uTexture2, uv2), (progress - 0.95) / 0.05);
    }
    return mix(oldImg, img, param);
  }

  void main() {
    gl_FragColor = glassEffect(vUv, uProgress);
  }
`;

export function Component({
  slides,
  autoSlideSpeed = 5000,
  transitionDuration = 1.8,
  className,
}: LuminaInteractiveListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const fallbackImgRef = useRef<HTMLImageElement>(null);
  const goPrevRef = useRef<() => void>(() => {});
  const goNextRef = useRef<() => void>(() => {});

  const effectiveSlides = slides && slides.length > 0 ? slides : DEFAULT_SLIDES;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || effectiveSlides.length === 0) return;

    let disposed = false;
    let currentSlideIndex = 0;
    let isTransitioning = false;
    let texturesLoaded = false;
    let isVisible = true;
    let dirtyFrames = 2;
    let rafId = 0;
    let autoSlideTimer: number | null = null;
    let progressInterval: number | null = null;
    let contentSwapTimeout: number | null = null;

    const PROGRESS_UPDATE_INTERVAL = 50;

    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let shaderMaterial: THREE.ShaderMaterial | null = null;
    const slideTextures: THREE.Texture[] = [];

    const renderAnimatedTitle = (containerEl: HTMLElement, text: string) => {
      const fragment = document.createDocumentFragment();
      const words = text.split(" ");
      words.forEach((word, wIdx) => {
        const wordSpan = document.createElement("span");
        wordSpan.style.display = "inline-block";
        wordSpan.style.whiteSpace = "nowrap";
        for (const ch of word) {
          const charSpan = document.createElement("span");
          charSpan.className = "lumina-char";
          charSpan.style.display = "inline-block";
          charSpan.style.opacity = "0";
          charSpan.textContent = ch;
          wordSpan.appendChild(charSpan);
        }
        fragment.appendChild(wordSpan);
        if (wIdx < words.length - 1) {
          fragment.appendChild(document.createTextNode(" "));
        }
      });
      containerEl.replaceChildren(fragment);
    };

    const updateFallbackImage = (idx: number) => {
      if (fallbackImgRef.current && effectiveSlides[idx]) {
        fallbackImgRef.current.src = effectiveSlides[idx].media;
        fallbackImgRef.current.alt = effectiveSlides[idx].title;
      }
    };

    const updateNavigationState = (idx: number) => {
      if (!navRef.current) return;
      const items = navRef.current.querySelectorAll<HTMLElement>(".slide-nav-item");
      items.forEach((el, i) => {
        const active = i === idx;
        el.dataset.active = active ? "true" : "false";
        el.style.opacity = active ? "1" : "0.62";
        if (active) {
          el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
      });
    };

    const updateSlideProgress = (idx: number, prog: number) => {
      const fill = navRef.current
        ?.querySelectorAll<HTMLElement>(".slide-nav-item")
        [idx]?.querySelector<HTMLElement>(".slide-progress-fill");
      if (fill) {
        fill.style.width = `${Math.min(100, Math.max(0, prog))}%`;
        fill.style.opacity = "1";
      }
    };

    const resetSlideProgress = (idx: number) => {
      const fill = navRef.current
        ?.querySelectorAll<HTMLElement>(".slide-nav-item")
        [idx]?.querySelector<HTMLElement>(".slide-progress-fill");
      if (fill) {
        fill.style.width = "0%";
      }
    };

    const stopTimers = () => {
      if (progressInterval !== null) {
        window.clearInterval(progressInterval);
        progressInterval = null;
      }
      if (autoSlideTimer !== null) {
        window.clearTimeout(autoSlideTimer);
        autoSlideTimer = null;
      }
    };

    const startAutoSlideTimer = () => {
      if (disposed || !texturesLoaded || effectiveSlides.length <= 1) return;
      stopTimers();
      let progress = 0;
      const increment = (100 / autoSlideSpeed) * PROGRESS_UPDATE_INTERVAL;
      progressInterval = window.setInterval(() => {
        if (disposed) {
          stopTimers();
          return;
        }
        progress += increment;
        updateSlideProgress(currentSlideIndex, progress);
        if (progress >= 100) {
          stopTimers();
          resetSlideProgress(currentSlideIndex);
          if (!isTransitioning) {
            navigateToSlide((currentSlideIndex + 1) % effectiveSlides.length);
          }
        }
      }, PROGRESS_UPDATE_INTERVAL);
    };

    const safeStartTimer = (delay = 0) => {
      stopTimers();
      if (disposed || !texturesLoaded || effectiveSlides.length <= 1) return;
      if (delay > 0) {
        autoSlideTimer = window.setTimeout(startAutoSlideTimer, delay);
      } else {
        startAutoSlideTimer();
      }
    };

    const animateContent = (idx: number, immediate = false) => {
      const titleEl = titleRef.current;
      const descEl = descRef.current;
      const badgeEl = badgeRef.current;
      const slide = effectiveSlides[idx];
      if (!titleEl || !descEl || !slide) return;

      const applyText = () => {
        if (disposed) return;
        const badgeText = slide.badge || "";
        if (badgeEl) badgeEl.textContent = badgeText;
        renderAnimatedTitle(titleEl, slide.title);
        descEl.textContent = slide.description;

        const chars = titleEl.querySelectorAll(".lumina-char");
        gsap.killTweensOf(chars);
        gsap.killTweensOf(descEl);
        if (badgeEl) gsap.killTweensOf(badgeEl);

        if (badgeEl) {
          gsap.fromTo(
            badgeEl,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
          );
        }

        const variant = idx % 6;
        switch (variant) {
          case 0:
            gsap.set(chars, { y: 22, opacity: 0 });
            gsap.to(chars, {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.02,
              ease: "power3.out",
            });
            break;
          case 1:
            gsap.set(chars, { y: -20, opacity: 0 });
            gsap.to(chars, {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.02,
              ease: "back.out(1.6)",
            });
            break;
          case 2:
            gsap.set(chars, { filter: "blur(8px)", scale: 1.35, opacity: 0 });
            gsap.to(chars, {
              filter: "blur(0px)",
              scale: 1,
              opacity: 1,
              duration: 0.85,
              stagger: { amount: 0.4, from: "random" },
              ease: "power2.out",
            });
            break;
          case 3:
            gsap.set(chars, { scale: 0, opacity: 0 });
            gsap.to(chars, {
              scale: 1,
              opacity: 1,
              duration: 0.6,
              stagger: 0.025,
              ease: "back.out(1.5)",
            });
            break;
          case 4:
            gsap.set(chars, { rotationX: 90, opacity: 0, transformOrigin: "50% 50%" });
            gsap.to(chars, {
              rotationX: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.025,
              ease: "power2.out",
            });
            break;
          default:
            gsap.set(chars, { x: 24, opacity: 0 });
            gsap.to(chars, {
              x: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.02,
              ease: "power3.out",
            });
        }

        gsap.fromTo(
          descEl,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, delay: 0.18, ease: "power3.out" },
        );
      };

      if (immediate) {
        applyText();
        return;
      }

      const prevChars = titleEl.querySelectorAll(".lumina-char");
      gsap.to(prevChars, { y: -14, opacity: 0, duration: 0.35, stagger: 0.01, ease: "power2.in" });
      gsap.to(descEl, { y: -8, opacity: 0, duration: 0.3, ease: "power2.in" });
      if (badgeEl) {
        gsap.to(badgeEl, { y: -8, opacity: 0, duration: 0.25, ease: "power2.in" });
      }
      if (contentSwapTimeout !== null) window.clearTimeout(contentSwapTimeout);
      contentSwapTimeout = window.setTimeout(applyText, 360);
    };

    const navigateToSlide = (targetIndex: number) => {
      if (disposed || isTransitioning || targetIndex === currentSlideIndex) return;
      stopTimers();
      resetSlideProgress(currentSlideIndex);

      const currentTexture = slideTextures[currentSlideIndex];
      const targetTexture = slideTextures[targetIndex];

      currentSlideIndex = targetIndex;
      updateNavigationState(currentSlideIndex);
      updateFallbackImage(currentSlideIndex);
      animateContent(currentSlideIndex, false);

      if (!shaderMaterial || !currentTexture || !targetTexture) {
        safeStartTimer(150);
        return;
      }

      isTransitioning = true;
      dirtyFrames = Math.max(dirtyFrames, 4);
      shaderMaterial.uniforms.uTexture1.value = currentTexture;
      shaderMaterial.uniforms.uTexture2.value = targetTexture;
      shaderMaterial.uniforms.uTexture1Size.value = currentTexture.userData.size;
      shaderMaterial.uniforms.uTexture2Size.value = targetTexture.userData.size;

      gsap.fromTo(
        shaderMaterial.uniforms.uProgress,
        { value: 0 },
        {
          value: 1,
          duration: transitionDuration,
          ease: "power2.inOut",
          onComplete: () => {
            if (disposed || !shaderMaterial) return;
            shaderMaterial.uniforms.uProgress.value = 0;
            shaderMaterial.uniforms.uTexture1.value = targetTexture;
            shaderMaterial.uniforms.uTexture1Size.value = targetTexture.userData.size;
            isTransitioning = false;
            dirtyFrames = 2;
            safeStartTimer(100);
          },
        },
      );
    };

    const buildNavigation = () => {
      const nav = navRef.current;
      if (!nav) return;
      nav.replaceChildren();
      effectiveSlides.forEach((slide, i) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "slide-nav-item text-left focus:outline-none";
        item.dataset.slideIndex = String(i);
        item.dataset.active = i === 0 ? "true" : "false";
        item.style.minWidth = "110px";
        item.style.flex = "0 0 auto";
        item.style.cursor = "pointer";
        item.style.opacity = i === 0 ? "1" : "0.62";
        item.style.transition = "opacity 0.25s ease";

        const progressLine = document.createElement("div");
        progressLine.className = "slide-progress-line";
        progressLine.style.height = "3px";
        progressLine.style.width = "100%";
        progressLine.style.background = "rgba(255,248,229,0.28)";
        progressLine.style.borderRadius = "999px";
        progressLine.style.overflow = "hidden";
        progressLine.style.marginBottom = "6px";

        const progressFill = document.createElement("div");
        progressFill.className = "slide-progress-fill";
        progressFill.style.height = "100%";
        progressFill.style.width = "0%";
        progressFill.style.background = "#FFD34E";
        progressFill.style.transition = "width 0.1s linear, opacity 0.25s ease";
        progressLine.appendChild(progressFill);

        const shortTitle =
          slide.title.length > 24 ? `${slide.title.slice(0, 23).trim()}…` : slide.title;
        const navTitle = document.createElement("div");
        navTitle.className = "slide-nav-title";
        navTitle.style.fontSize = "13px";
        navTitle.style.fontWeight = "500";
        navTitle.style.color = "#FFF8E5";
        navTitle.style.whiteSpace = "nowrap";
        navTitle.style.overflow = "hidden";
        navTitle.style.textOverflow = "ellipsis";
        navTitle.style.maxWidth = "140px";
        navTitle.textContent = shortTitle;

        item.appendChild(progressLine);
        item.appendChild(navTitle);
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          if (!isTransitioning && i !== currentSlideIndex) {
            navigateToSlide(i);
          }
        });
        nav.appendChild(item);
      });
    };

    goPrevRef.current = () => {
      if (effectiveSlides.length <= 1) return;
      navigateToSlide((currentSlideIndex - 1 + effectiveSlides.length) % effectiveSlides.length);
    };

    goNextRef.current = () => {
      if (effectiveSlides.length <= 1) return;
      navigateToSlide((currentSlideIndex + 1) % effectiveSlides.length);
    };

    const loadTexture = (src: string) =>
      new Promise<THREE.Texture>((resolve, reject) => {
        const loader = new THREE.TextureLoader();
        loader.load(
          src,
          (tex) => {
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.userData = {
              size: new THREE.Vector2(
                tex.image?.width || 1280,
                tex.image?.height || 960,
              ),
            };
            resolve(tex);
          },
          undefined,
          reject,
        );
      });

    const init = async () => {
      buildNavigation();
      updateFallbackImage(0);
      animateContent(0, true);

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || 560;

      try {
        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

        shaderMaterial = new THREE.ShaderMaterial({
          uniforms: {
            uTexture1: { value: null },
            uTexture2: { value: null },
            uProgress: { value: 0 },
            uResolution: { value: new THREE.Vector2(width, height) },
            uTexture1Size: { value: new THREE.Vector2(1280, 960) },
            uTexture2Size: { value: new THREE.Vector2(1280, 960) },
            uGlobalIntensity: { value: 1.0 },
            uSpeedMultiplier: { value: 1.0 },
            uDistortionStrength: { value: 1.0 },
            uGlassRefractionStrength: { value: 1.0 },
            uGlassChromaticAberration: { value: 1.0 },
            uGlassBubbleClarity: { value: 1.0 },
            uGlassEdgeGlow: { value: 1.0 },
            uGlassLiquidFlow: { value: 1.0 },
          },
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
        });

        geometry = new THREE.PlaneGeometry(2, 2);
        scene.add(new THREE.Mesh(geometry, shaderMaterial));

        const renderLoop = () => {
          if (disposed) return;
          rafId = window.requestAnimationFrame(renderLoop);
          if (!isVisible) return;
          if (isTransitioning || dirtyFrames > 0) {
            if (dirtyFrames > 0) dirtyFrames--;
            if (renderer && scene && camera) {
              renderer.render(scene, camera);
            }
          }
        };
        renderLoop();

        // Load first two slides immediately so interactive showcase renders fast,
        // then stream remaining slide textures progressively without blocking startup.
        const initialCount = Math.min(2, effectiveSlides.length);
        for (let i = 0; i < initialCount; i++) {
          if (disposed) return;
          try {
            const tex = await loadTexture(effectiveSlides[i].media);
            if (disposed) {
              tex.dispose();
              return;
            }
            slideTextures[i] = tex;
          } catch {
            // Skip failed texture cleanly
          }
        }

        if (disposed || !shaderMaterial) return;

        if (slideTextures[0]) {
          shaderMaterial.uniforms.uTexture1.value = slideTextures[0];
          shaderMaterial.uniforms.uTexture2.value = slideTextures[1] || slideTextures[0];
          shaderMaterial.uniforms.uTexture1Size.value = slideTextures[0].userData.size;
          shaderMaterial.uniforms.uTexture2Size.value = (slideTextures[1] || slideTextures[0]).userData.size;
          dirtyFrames = 3;
          texturesLoaded = true;
          safeStartTimer(200);
        } else {
          texturesLoaded = true;
          safeStartTimer(200);
        }

        for (let i = initialCount; i < effectiveSlides.length; i++) {
          if (disposed) return;
          try {
            const tex = await loadTexture(effectiveSlides[i].media);
            if (disposed) {
              tex.dispose();
              return;
            }
            slideTextures[i] = tex;
          } catch {
            // Skip failed texture cleanly
          }
        }
      } catch {
        // Fallback <img> underneath ensures stage stays populated even without WebGL
        texturesLoaded = true;
        safeStartTimer(200);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !renderer || !shaderMaterial || !container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 560;
      renderer.setSize(w, h);
      shaderMaterial.uniforms.uResolution.value.set(w, h);
      dirtyFrames = 2;
    });
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) dirtyFrames = Math.max(dirtyFrames, 2);
      },
      { rootMargin: "120px" },
    );
    visibilityObserver.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) stopTimers();
      else if (!isTransitioning) safeStartTimer();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    init();

    return () => {
      disposed = true;
      goPrevRef.current = () => {};
      goNextRef.current = () => {};
      stopTimers();
      if (contentSwapTimeout !== null) window.clearTimeout(contentSwapTimeout);
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      slideTextures.forEach((t) => t?.dispose());
      geometry?.dispose();
      shaderMaterial?.dispose();
      renderer?.dispose();
    };
  }, [autoSlideSpeed, effectiveSlides, transitionDuration]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-[82svh] min-h-[480px] w-full overflow-hidden bg-[#04391F] sm:h-[84vh] sm:min-h-[600px]",
        className,
      )}
    >
      {/* Clean fallback image underneath WebGL canvas */}
      <img
        ref={fallbackImgRef}
        src={effectiveSlides[0]?.media}
        alt={effectiveSlides[0]?.title}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* WebGL Glass-Refraction Shader Canvas */}
      <canvas
        ref={canvasRef}
        className="webgl-canvas pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Adaptive Dark-Forest Gradient Veil for crisp white/gold readability */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#032B17]/92 via-[#04391F]/55 to-[#04391F]/30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#032B17]/80 via-[#04391F]/35 to-transparent"
        aria-hidden="true"
      />

      {/* Main Content Overlay */}
      <div className="relative z-20 flex h-full flex-col justify-between p-5 sm:p-10 lg:p-14">
        <div className="my-auto max-w-3xl space-y-3 pt-4 sm:space-y-4 sm:pt-0">
          <span
            ref={badgeRef}
            className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-[#FFD34E] sm:text-base"
          />
          <h2
            ref={titleRef}
            className="font-serif-display text-2xl font-semibold leading-tight text-[#FFFFFF] drop-shadow-sm sm:text-5xl lg:text-6xl"
          />
          <p
            ref={descRef}
            className="max-w-2xl text-sm leading-relaxed text-[#FFF8E5]/95 sm:text-xl"
          />
          <div className="pt-1 sm:pt-2">
            <Link
              to="/about#founder"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-[#FFD34E] px-6 py-2.5 text-sm font-semibold text-[#075B32] shadow-sm transition-colors hover:bg-[#FFFFFF] sm:px-7 sm:py-3 sm:text-base"
            >
              <span>View Founder Profile</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Bottom Progress Navigation Rail + Previous / Next Arrow Controls */}
        <div className="flex flex-col gap-4 pt-3">
          <nav
            ref={navRef}
            aria-label="Milestones timeline navigation"
            className="slides-navigation flex w-full items-end gap-4 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          />

          {effectiveSlides.length > 1 && (
            <div className="flex items-center justify-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => goPrevRef.current()}
                aria-label="Previous achievement image"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#075B32]/85 text-[#FFF8E5] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-[#FFD34E] hover:text-[#075B32] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD34E] sm:h-12 sm:w-12"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => goNextRef.current()}
                aria-label="Next achievement image"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#075B32]/85 text-[#FFF8E5] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-[#FFD34E] hover:text-[#075B32] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD34E] sm:h-12 sm:w-12"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export { Component as LuminaInteractiveList };
export default Component;
